import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { BetError } from '../errors/bet-error'
import type { BetView } from '../lib/bet-view'
import type { Op } from '../lib/claim'
import { describeClaim, isValidClaim, METRIC_VALUES, OPS } from '../lib/claim'
import { priceClaim } from '../lib/pricing/book'
import type { Priced } from '../lib/pricing/book'
import { BET_WINDOW_MS, isBettingOpen } from '../lib/window'
import { betRelation } from '../server/bet-access'
import { betSelect, toBetView } from '../server/bet-select'
import { getBundle } from '../server/book-store'
import { createBetRow } from '../server/create-bet-row'
import { catalogOf, loadMatchContext, sideNames, subjectOfSpec, targetOf } from '../server/match-context'
import type { CatalogEntry } from '../server/match-context'
import { ensureMarkets } from '../server/seed-markets'

const uuid = z.string().uuid()

export interface MatchInfo {
  live: boolean
  startingScore: number
  outMode: string
  formatLabel: string
  support: 'full' | 'legs' | 'winner' | 'none'
  teamSize: number
  teams: { id: string; name: string; color: string; players: { id: string; name: string }[] }[]
}

export interface MatchBets {
  bets: BetView[]
  canOpen: boolean
  participant: boolean
  closesInMs: number | null
  match: MatchInfo | null
  /** Az új fogadáshoz választható alanyok és metrikáik. */
  catalog: CatalogEntry[]
}

/** GET MATCH BETS: egy meccs fogadásai (a meccs oldalához), az alap-piacok felvételével, ha még nincsenek. */
export const getMatchBets = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ matchId: uuid }))
  .handler(async ({ data, context: { me } }): Promise<MatchBets> => {
    const rel = await betRelation(prisma, data.matchId, me)
    if (!rel?.visible) throw new BetError('NOT_FOUND')

    await ensureMarkets(data.matchId)
    const [ctx, rows] = await Promise.all([loadMatchContext(prisma, data.matchId), prisma.bet.findMany({ where: { matchId: data.matchId }, orderBy: { createdAt: 'asc' }, select: betSelect })])
    const open = !!ctx && isBettingOpen({ status: ctx.status, version: ctx.version, firstThrowAt: ctx.firstThrowAt })
    // A számláló: csak az első dobás után fut (addig nincs határidő)
    const closesInMs = open && ctx.version > 0 && ctx.firstThrowAt ? Math.max(0, ctx.firstThrowAt.getTime() + BET_WINDOW_MS - Date.now()) : null
    return {
      bets: rows.map((b) => toBetView(b, me, rel.eligible && open)),
      canOpen: rel.eligible && open && ctx.support !== 'none',
      participant: rel.participant,
      closesInMs,
      match: ctx
        ? {
            live: ctx.status === 'ONGOING',
            startingScore: ctx.startingScore,
            outMode: ctx.outMode,
            formatLabel: ctx.formatLabel,
            support: ctx.support,
            teamSize: ctx.teamSize,
            teams: ctx.teams.map((t) => ({ id: t.id, name: t.name, color: t.color, players: t.players.map((p) => ({ id: p.id, name: p.name })) })),
          }
        : null,
      catalog: ctx ? catalogOf(ctx) : [],
    }
  })

export const claimSchema = z.object({
  matchId: uuid,
  kind: z.enum(['MATCH', 'TEAM', 'PLAYER']),
  /** Csapat / játékos azonosító (a MATCH alanynál nincs). */
  subjectId: uuid.optional(),
  metric: z.enum(METRIC_VALUES),
  op: z.enum(OPS as [Op, ...Op[]]).optional(),
  line: z.number().finite().optional(),
})

type ClaimInput = z.infer<typeof claimSchema>

/** A kérés ellenőrzése és árazása; hibát dob, ha az állítás nem kínálható. */
async function priceRequest(data: ClaimInput) {
  const ctx = await loadMatchContext(prisma, data.matchId)
  if (!ctx) throw new BetError('NOT_FOUND')
  const op = (data.op ?? null)
  const line = data.line ?? null
  const kind = data.kind
  const metric = data.metric
  if (metric === 'WINNER' || !isValidClaim(kind, metric, op, line, ctx.teamSize)) throw new BetError('INVALID_CLAIM')
  if ((kind === 'MATCH') !== (data.subjectId === undefined)) throw new BetError('INVALID_CLAIM')
  const target = targetOf(ctx, kind, data.subjectId ?? null)
  if (!target) throw new BetError('INVALID_CLAIM')
  // Csak a modell által támogatott metrikák
  if (!catalogOf(ctx).some((c) => c.kind === kind && c.id === (data.subjectId ?? null) && c.metrics.includes(metric))) throw new BetError('NOT_OFFERED')
  const bundle = await getBundle(prisma, data.matchId)
  const priced = bundle ? priceClaim(bundle.book, { metric, side: target.side, op, line, ...(target.slot === undefined ? {} : { slot: target.slot }) }) : null
  if (!bundle || !priced) throw new BetError('NOT_OFFERED')
  return { ctx: bundle.ctx, priced }
}

export interface BetPreview {
  claim: string
  probability: number
  low: number
  high: number
  yes: number
  no: number
  /** null: nyitható; különben az ok. */
  unavailable: string | null
  model: Priced['model']
  existingBetId: string | null
}

/** PREVIEW BET: az állítás esélye, szorzói és görbéje (az ablak élő előnézete); semmit nem ír. */
export const previewBet = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(claimSchema)
  .handler(async ({ data, context: { me } }): Promise<BetPreview> => {
    const rel = await betRelation(prisma, data.matchId, me)
    if (!rel?.visible) throw new BetError('NOT_FOUND')
    const { ctx, priced } = await priceRequest(data)
    const subject = subjectOfSpec(ctx, priced.spec)
    const existing = subject
      ? await prisma.bet.findFirst({
          where: { matchId: data.matchId, status: 'OPEN', subjectKind: subject.kind, teamId: subject.teamId, playerId: subject.playerId, metric: priced.spec.metric, op: priced.spec.op, line: priced.spec.line },
          select: { id: true },
        })
      : null
    return {
      claim: describeClaim({ kind: subject?.kind ?? 'MATCH', subjectName: subject?.name ?? 'Match', metric: priced.spec.metric, op: priced.spec.op, line: priced.spec.line, teams: sideNames(ctx) }),
      probability: priced.probability,
      low: priced.low,
      high: priced.high,
      yes: priced.yes,
      no: priced.no,
      unavailable: priced.unavailable,
      model: priced.model,
      existingBetId: existing?.id ?? null,
    }
  })

/**
 * CREATE BET: új fogadás felvétele (tét nélkül; az oldalt és a tétet utána a csatlakozás adja meg).
 * A Winner nem hozható létre (automatikusan nyitott). Ha ugyanez már nyitva van, azt adja vissza.
 */
export const createBet = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(claimSchema)
  .handler(async ({ data, context: { me } }): Promise<{ betId: string; existed: boolean }> => {
    const rel = await betRelation(prisma, data.matchId, me)
    if (!rel?.visible) throw new BetError('NOT_FOUND')
    if (rel.participant) throw new BetError('OWN_MATCH')
    if (!rel.eligible) throw new BetError('NOT_ELIGIBLE')
    const { ctx, priced } = await priceRequest(data)
    if (priced.unavailable !== null) throw new BetError('NOT_OFFERED')
    try {
      return await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM public.matches WHERE id = ${data.matchId}::uuid FOR UPDATE`
        const fresh = await loadMatchContext(tx, data.matchId)
        if (!fresh || !isBettingOpen({ status: fresh.status, version: fresh.version, firstThrowAt: fresh.firstThrowAt })) throw new BetError('CLOSED')
        return createBetRow(tx, ctx, priced, me)
      })
    } catch (e) {
      throw e instanceof BetError ? e : BetError.fromDb(e)
    }
  })
