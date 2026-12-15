import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { BetError } from '../errors/bet-error'
import { describeClaim, isValidClaim, OPS, type Metric, type Op, type SubjectKind } from '../lib/claim'
import { oddsFor } from '../lib/odds'
import { isBettingOpen } from '../lib/window'
import { betRelation } from '../server/bet-access'
import { loadOddsContext } from '../server/odds-context'

const uuid = z.string().uuid()
const METRIC_VALUES = ['WINNER', 'FINAL_LEGS', 'HIGHEST_CHECKOUT', 'AVERAGE', 'CHECKOUT_PCT', 'DARTS_THROWN', 'SCORES_100', 'HAS_180'] as const

export const openBetSchema = z.object({
  matchId: uuid,
  kind: z.enum(['MATCH', 'TEAM', 'PLAYER']),
  /** Csapat / játékos azonosító (a MATCH alanynál nincs). */
  subjectId: uuid.optional(),
  metric: z.enum(METRIC_VALUES),
  op: z.enum(OPS as [Op, ...Op[]]).optional(),
  line: z.number().finite().optional(),
  /** TRUE (AGREE) vagy FALSE (AGAINST): erre az oldalra tesz a nyitó. */
  side: z.enum(['AGREE', 'AGAINST']),
  stake: z.number().int().min(1).max(100000),
})

/**
 * OPEN BET: új állítás nyitása, a nyitó a választott oldalra (TRUE / FALSE) tesz. Az első dobás után még 3 percig, jogosult felhasználó.
 * Ha ugyanez az állítás már nyitva van, a nyitó csatlakozik hozzá (nem jön létre kettő).
 * A tétet és a határokat az SQL-függvény (bet_place_entry) ellenőrzi és vonja le, ugyanebben a tranzakcióban.
 */
export const openBet = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(openBetSchema)
  .handler(async ({ data, context: { me } }): Promise<{ betId: string; joined: boolean }> => {
    const op = (data.op ?? null) as Op | null
    const line = data.line ?? null
    // CHECK
    if (!isValidClaim(data.kind as SubjectKind, data.metric as Metric, op, line)) throw new BetError('INVALID_CLAIM')
    if ((data.kind === 'MATCH') !== (data.subjectId === undefined)) throw new BetError('INVALID_CLAIM')
    const rel = await betRelation(prisma, data.matchId, me)
    if (!rel?.visible) throw new BetError('NOT_FOUND')
    if (rel.participant) throw new BetError('OWN_MATCH')
    if (!rel.eligible) throw new BetError('NOT_ELIGIBLE')

    try {
      // ACTION
      return await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM public.matches WHERE id = ${data.matchId}::uuid FOR UPDATE`
        const m = await tx.match.findUnique({
          where: { id: data.matchId },
          select: {
            status: true,
            version: true,
            turns: { where: { seq: 1 }, take: 1, select: { createdAt: true } },
            clubId: true,
            club: { select: { name: true } },
            teams: { orderBy: { position: 'asc' }, select: { id: true, name: true, players: { select: { id: true, name: true } } } },
          },
        })
        if (!m) throw new BetError('NOT_FOUND')
        if (!isBettingOpen({ status: m.status, version: m.version, firstThrowAt: m.turns[0]?.createdAt ?? null })) throw new BetError('CLOSED')

        // Az alany a meccsé-e
        let subjectName = 'Match'
        let teamId: string | null = null
        let playerId: string | null = null
        if (data.kind === 'TEAM') {
          const t = m.teams.find((x) => x.id === data.subjectId)
          if (!t) throw new BetError('INVALID_CLAIM')
          subjectName = t.name
          teamId = t.id
        } else if (data.kind === 'PLAYER') {
          const p = m.teams.flatMap((t) => t.players).find((x) => x.id === data.subjectId)
          if (!p) throw new BetError('INVALID_CLAIM')
          subjectName = p.name
          playerId = p.id
        }

        // Ugyanez az állítás már nyitva van: csatlakozás
        const existing = await tx.bet.findFirst({
          where: { matchId: data.matchId, status: 'OPEN', subjectKind: data.kind, teamId, playerId, metric: data.metric, op, line },
          select: { id: true },
        })
        let betId = existing?.id
        if (!betId) {
          // A szorzók a nyitáskor rögzülnek (a statisztikából); aki később beszáll, ugyanezt kapja
          const odds = oddsFor(data.metric, op, line, data.kind, await loadOddsContext(tx, { matchId: data.matchId, kind: data.kind, subjectId: data.subjectId ?? null, metric: data.metric }))
          const created = await tx.bet.create({
            data: {
              matchId: data.matchId,
              clubId: m.clubId,
              createdById: me,
              subjectKind: data.kind,
              teamId,
              playerId,
              metric: data.metric,
              op,
              line,
              claim: describeClaim({ kind: data.kind, subjectName, metric: data.metric, op, line }),
              clubName: m.club?.name ?? null,
              teamName: subjectName,
              matchLabel: m.teams.map((t) => t.name).join(' vs '),
              multiplierAgree: odds.agree,
              multiplierAgainst: odds.against,
            },
            select: { id: true },
          })
          betId = created.id
        }
        await tx.$queryRaw`SELECT public.bet_place_entry(${betId}::uuid, ${me}::uuid, ${data.side}::public.bet_side, ${data.stake}::int) AS entry`
        return { betId, joined: !!existing }
      })
    } catch (e) {
      throw e instanceof BetError ? e : BetError.fromDb(e)
    }
  })