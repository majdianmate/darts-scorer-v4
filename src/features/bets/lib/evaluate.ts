import type { StatsView } from '#/features/match/lib/stats/stat-set'
import type { MatchStatsView } from '#/features/match/lib/stats/engine'
import { compare, METRICS, type Metric, type Op, type SubjectKind } from './claim'

export interface EvalBet {
  subjectKind: SubjectKind
  teamId: string | null
  playerId: string | null
  metric: Metric
  op: Op | null
  line: number | null
}

export interface EvalContext {
  stats: MatchStatsView
  winnerTeamId: string | null
}

/** A meccs összes csapatának statisztikái egyben (a "Match" alanyhoz). */
function matchTotals(stats: MatchStatsView) {
  const all = Object.values(stats.teams)
  return {
    darts: all.reduce((a, s) => a + s.darts.darts, 0),
    n100: all.reduce((a, s) => a + s.buckets.n100, 0),
    n180: all.reduce((a, s) => a + s.buckets.n180, 0),
    bestCheckout: all.reduce((a, s) => Math.max(a, s.checkout.best), 0),
  }
}

/** A metrika értéke az alanyra; null, ha az alany nincs a statisztikában (törölt csapat / játékos). */
export function metricValue(bet: EvalBet, ctx: EvalContext): number | null {
  if (bet.subjectKind === 'MATCH') {
    const t = matchTotals(ctx.stats)
    switch (bet.metric) {
      case 'DARTS_THROWN': return t.darts
      case 'SCORES_100': return t.n100
      case 'HIGHEST_CHECKOUT': return t.bestCheckout
      case 'HAS_180': return t.n180
      default: return null
    }
  }
  const s: StatsView | undefined = bet.subjectKind === 'TEAM' ? ctx.stats.teams[bet.teamId ?? ''] : ctx.stats.players[bet.playerId ?? '']
  if (!s) return null
  switch (bet.metric) {
    case 'FINAL_LEGS': return s.legs.won
    case 'HIGHEST_CHECKOUT': return s.checkout.best
    case 'AVERAGE': return s.average
    case 'CHECKOUT_PCT': return s.checkout.percent ?? 0
    case 'DARTS_THROWN': return s.darts.darts
    case 'SCORES_100': return s.buckets.n100
    case 'HAS_180': return s.buckets.n180
    default: return null
  }
}

/** Igaz lett-e az állítás? null = nem eldönthető (pl. törölt alany): a fogadás visszatérül. */
export function evaluateClaim(bet: EvalBet, ctx: EvalContext): boolean | null {
  if (bet.metric === 'WINNER') {
    if (bet.subjectKind !== 'TEAM' || !bet.teamId || !ctx.winnerTeamId) return null
    return ctx.winnerTeamId === bet.teamId
  }
  const value = metricValue(bet, ctx)
  if (value === null) return null
  if (bet.metric === 'HAS_180') return value >= 1
  if (!METRICS[bet.metric].numeric || bet.op === null || bet.line === null) return null
  return compare(value, bet.op, bet.line)
}