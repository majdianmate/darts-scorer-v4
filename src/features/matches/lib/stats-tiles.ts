import type { StatsView } from './stats/stat-set'

export interface StatTile {
  key: string
  label: string
  /** Van-e vezető csapat (korona). */
  crown: boolean
  /** Az összehasonlítás értéke (nagyobb = jobb), null = még nincs adat. */
  compare: (s: StatsView) => number | null
  text: (s: StatsView) => string
}

const avg = (n: number) => (n > 0 ? n.toFixed(1) : '–')
const pos = (n: number) => (n > 0 ? n : null)

export const STAT_TILES: StatTile[] = [
  { key: 'leg', label: 'Leg avg', crown: true, compare: (s) => pos(s.legAverage.leg), text: (s) => avg(s.legAverage.leg) },
  { key: 'prevLeg', label: 'Prev leg avg', crown: true, compare: (s) => (s.legAverage.prev ? s.legAverage.prev : null), text: (s) => (s.legAverage.prev ? s.legAverage.prev.toFixed(1) : '–') },
  { key: 'game', label: 'Game avg', crown: true, compare: (s) => pos(s.average), text: (s) => avg(s.average) },
  { key: 'first9', label: '1st 9 avg', crown: true, compare: (s) => pos(s.firstNine), text: (s) => avg(s.firstNine) },
  { key: 'bestCheckout', label: 'Best checkout', crown: true, compare: (s) => pos(s.checkout.best), text: (s) => (s.checkout.best ? String(s.checkout.best) : '–') },
  {
    key: 'checkoutRate',
    label: 'Checkout rate',
    crown: true,
    compare: (s) => (s.checkout.percent !== null && s.checkout.percent > 0 ? s.checkout.percent : null),
    text: (s) => (s.checkout.chances ? `${(s.checkout.percent ?? 0).toFixed(0)}% (${s.checkout.hits}/${s.checkout.chances})` : '–'),
  },
  { key: '60', label: '60+', crown: true, compare: (s) => pos(s.buckets.n60), text: (s) => `×${s.buckets.n60}` },
  { key: '100', label: '100+', crown: true, compare: (s) => pos(s.buckets.n100), text: (s) => `×${s.buckets.n100}` },
  { key: '140', label: '140+', crown: true, compare: (s) => pos(s.buckets.n140), text: (s) => `×${s.buckets.n140}` },
  { key: '180', label: '180', crown: true, compare: (s) => pos(s.buckets.n180), text: (s) => `×${s.buckets.n180}` },
  { key: 'highest', label: 'Highest visit', crown: true, compare: (s) => pos(s.highest), text: (s) => String(s.highest) },
  { key: 'lead', label: 'Largest lead', crown: true, compare: (s) => pos(s.largestLead), text: (s) => (s.largestLead > 0 ? `+${s.largestLead}` : '–') },
  { key: 'darts', label: 'Darts thrown', crown: false, compare: (s) => pos(s.darts.darts), text: (s) => String(s.darts.darts) },
  { key: 'doubles', label: 'Doubles hit', crown: false, compare: (s) => (s.doubles.percent !== null ? s.doubles.percent : null), text: (s) => (s.doubles.attempts ? `${(s.doubles.percent ?? 0).toFixed(0)}%` : '–') },
]

/** A csempe vezető csapata: egyedüli maximum (döntetlennél vagy adat nélkül senki). */
export function leaderOf(tile: StatTile, teams: Record<string, StatsView>): string | null {
  if (!tile.crown) return null
  const values = Object.entries(teams).map(([id, s]) => [id, tile.compare(s)] as const)
  const max = Math.max(...values.map(([, v]) => v ?? 0))
  if (max <= 0) return null
  const top = values.filter(([, v]) => v === max)
  return top.length === 1 ? (top[0]?.[0] ?? null) : null
}