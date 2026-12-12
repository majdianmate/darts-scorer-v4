import type { Prisma } from '#/generated/prisma/client'
import type { TurnRow } from '#/features/match/lib/match-view'
import { matchStats } from '#/features/match/lib/match-stats'
import { parseSettings } from '#/features/match/settings/stored'
import { evaluateClaim } from '../lib/evaluate'
import type { Metric, Op, SubjectKind } from '../lib/claim'

type Tx = Prisma.TransactionClient

/**
 * A meccs végén (az ELO-val egy tranzakcióban): minden nyitott fogadás állítása kiértékelődik a meccs statisztikáiból,
 * majd az SQL-függvény (settle_bet) számolja el. Végleges: a meccs későbbi törlése / visszavonása már nem korrigál
 * (csak OPEN fogadás számolódik el). Ami nem eldönthető (pl. törölt alany), visszatérül.
 */
export async function settleMatchBets(tx: Tx, matchId: string) {
  const bets = await tx.bet.findMany({ where: { matchId, status: 'OPEN' }, select: { id: true, subjectKind: true, teamId: true, playerId: true, metric: true, op: true, line: true } })
  if (bets.length === 0) return

  const m = await tx.match.findUnique({
    where: { id: matchId },
    select: {
      status: true,
      winnerTeamId: true,
      gameMode: true,
      settings: true,
      teams: { select: { id: true, players: { select: { id: true } } } },
      turns: { orderBy: { seq: 'asc' }, select: { teamId: true, playerId: true, score: true, darts: true, dartsThrown: true, forced: true, checkoutAttempts: true } },
    },
  })
  if (!m || m.status !== 'ENDED') return

  const { game } = parseSettings(m.gameMode, m.settings)
  const stats = matchStats({
    id: matchId,
    game,
    teams: m.teams,
    turns: m.turns as unknown as TurnRow[],
  } as unknown as Parameters<typeof matchStats>[0])

  for (const b of bets) {
    const truth = evaluateClaim(
      { subjectKind: b.subjectKind as SubjectKind, teamId: b.teamId, playerId: b.playerId, metric: b.metric as Metric, op: b.op as Op | null, line: b.line },
      { stats, winnerTeamId: m.winnerTeamId },
    )
    await tx.$executeRaw`SELECT public.settle_bet(${b.id}::uuid, ${truth}::boolean)`
  }
}