import type { StatsView } from '#/features/match/lib/stats/stat-set'
import type { MatchStatsView } from '#/features/match/lib/stats/engine'
import { compare, decodeScore, METRICS } from './claim'
import type { Metric, Op, SubjectKind } from './claim'
import { factKey } from './visit-facts'
import type { VisitFacts } from './visit-facts'

const get = <T,>(r: Readonly<Record<string, T>>, k: string): T | undefined => r[k]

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
  /** A körökből számolt tények (legnagyobb kör, kiszállók). */
  facts: VisitFacts
  /** Játékos azonosító (MatchPlayer.id) → csapat azonosító. */
  teamOfPlayer: ReadonlyMap<string, string>
  /** A csapatok sorrendben (a leg-eredmény: az első csapat legjei – a másodiké). */
  teamOrder: readonly string[]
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

/** A fogadás alanyának csapata (játékosnál a csapata; a meccsnél nincs). */
function teamOf(bet: EvalBet, ctx: EvalContext): string | null {
  if (bet.subjectKind === 'TEAM') return bet.teamId
  if (bet.subjectKind === 'PLAYER') return ctx.teamOfPlayer.get(bet.playerId ?? '') ?? null
  return null
}

/** A metrika értéke az alanyra; null, ha az alany nincs a statisztikában (törölt csapat / játékos). */
export function metricValue(bet: EvalBet, ctx: EvalContext): number | null {
  if (bet.subjectKind === 'MATCH') {
    const t = matchTotals(ctx.stats)
    switch (bet.metric) {
      case 'DARTS_THROWN': return t.darts
      case 'SCORES_100': return t.n100
      case 'HIGHEST_CHECKOUT': return t.bestCheckout
      case 'HIGHEST_VISIT': return ctx.facts.maxVisit.get('m') ?? 0
      case 'HAS_180': return t.n180
      default: return null
    }
  }
  if (bet.metric === 'FINAL_LEGS') {
    const team = teamOf(bet, ctx)
    return team ? (get(ctx.stats.teams, team)?.legs.won ?? null) : null
  }
  if (bet.metric === 'HIGHEST_VISIT') {
    const key = factKey(bet)
    // Az alany akkor létezik, ha dobott legalább egy kört
    return ctx.facts.maxVisit.get(key) ?? (bet.subjectKind === 'TEAM' ? (get(ctx.stats.teams, bet.teamId ?? '') ? 0 : null) : get(ctx.stats.players, bet.playerId ?? '') ? 0 : null)
  }
  const s: StatsView | undefined = bet.subjectKind === 'TEAM' ? get(ctx.stats.teams, bet.teamId ?? '') : get(ctx.stats.players, bet.playerId ?? '')
  if (!s) return null
  switch (bet.metric) {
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
  switch (bet.metric) {
    case 'WINNER': {
      const team = teamOf(bet, ctx)
      if (!team || !ctx.winnerTeamId) return null
      return ctx.winnerTeamId === team
    }
    case 'FINAL_SCORE': {
      const [first, second] = ctx.teamOrder
      if (bet.line === null || !first || !second) return null
      const a = get(ctx.stats.teams, first)?.legs.won
      const b = get(ctx.stats.teams, second)?.legs.won
      if (a === undefined || b === undefined) return null
      const [x, y] = decodeScore(bet.line)
      return a === x && b === y
    }
    case 'ANY_CHECKOUT': {
      if (bet.op === null || bet.line === null) return null
      const op = bet.op
      const line = bet.line
      return (ctx.facts.checkouts.get(factKey(bet)) ?? []).some((v) => compare(v, op, line))
    }
    case 'HAS_180': {
      const value = metricValue(bet, ctx)
      return value === null ? null : value >= 1
    }
    default: {
      const value = metricValue(bet, ctx)
      if (value === null) return null
      if (!METRICS[bet.metric].numeric || bet.op === null || bet.line === null) return null
      return compare(value, bet.op, bet.line)
    }
  }
}
