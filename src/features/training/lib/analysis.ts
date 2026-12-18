import {
  aimAt,
  aimLabel,
  hitAt,
  hitLabel,
  targetPoint,
} from '#/features/match/lib/board'
import type { AimTarget } from '#/features/match/lib/board'
import {
  BOARD_RADIUS_MM,
  isHit,
  roundsOf,
  sameTarget,
  targetsOf,
  trainingStats,
} from './training'
import type { TrainingDart, TrainingStats } from './training'

/** Egy edzés (vagy bármilyen dobás-halmaz) részletes kiértékelése. Tiszta függvények, a kliens számolja. */

const R = BOARD_RADIUS_MM
const mm = (radii: number) => radii * R
const mean = (xs: readonly number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0

/** Wilson-féle 95%-os megbízhatósági intervallum egy találati arányra. */
export function wilson(
  hits: number,
  n: number,
  z = 1.96,
): { low: number; high: number } | null {
  if (n <= 0) return null
  const p = hits / n
  const z2 = z * z
  const denom = 1 + z2 / n
  const centre = (p + z2 / (2 * n)) / denom
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denom
  return { low: Math.max(0, centre - half), high: Math.min(1, centre + half) }
}

export interface Ellipse {
  /** Az átlagos becsapódási pont (tábla-sugárban, abszolút). */
  cx: number
  cy: number
  /** Az 1σ-s ellipszis féltengelyei (tábla-sugárban) és a forgatása fokban. */
  rx: number
  ry: number
  angleDeg: number
  sigmaXmm: number
  sigmaYmm: number
  /** A vízszintes és függőleges hiba korrelációja. */
  rho: number
}

/** A becsapódási pontok szórás-ellipszise (főtengely-transzformációval). */
export function errorEllipse(darts: readonly TrainingDart[]): Ellipse | null {
  const n = darts.length
  if (n < 3) return null
  const xs = darts.map((d) => d.landing.x)
  const ys = darts.map((d) => d.landing.y)
  const mx = mean(xs)
  const my = mean(ys)
  let sxx = 0
  let syy = 0
  let sxy = 0
  for (let i = 0; i < n; i++) {
    const dx = (xs[i] ?? 0) - mx
    const dy = (ys[i] ?? 0) - my
    sxx += dx * dx
    syy += dy * dy
    sxy += dx * dy
  }
  sxx /= n - 1
  syy /= n - 1
  sxy /= n - 1
  const tr = sxx + syy
  const det = sxx * syy - sxy * sxy
  const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det))
  const l1 = tr / 2 + disc
  const l2 = Math.max(0, tr / 2 - disc)
  const angle = 0.5 * Math.atan2(2 * sxy, sxx - syy)
  return {
    cx: mx,
    cy: my,
    rx: Math.sqrt(l1),
    ry: Math.sqrt(l2),
    angleDeg: (angle * 180) / Math.PI,
    sigmaXmm: mm(Math.sqrt(sxx)),
    sigmaYmm: mm(Math.sqrt(syy)),
    rho: sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0,
  }
}

export interface RoundPoint {
  round: number
  darts: number
  hits: number
  total: number
  avgDistMm: number
  cumHitRate: number
  cumAvgDistMm: number
  /** Futó szórás eddig (az edzés elejétől), ha már van elég nyíl. */
  sigmaMm: number | null
}
export interface Histogram {
  binMm: number
  bins: { from: number; to: number; count: number }[]
}
export interface DartSlotStats {
  index: number
  n: number
  hitRate: number | null
  avgDistMm: number | null
  avgScore: number | null
}
export interface LandingShare {
  label: string
  count: number
  share: number
  /** A legtöbb ilyen helyre esett nyíl találat volt. */
  hit: boolean
}
export interface TargetRow {
  label: string
  darts: number
  hitRate: number | null
  avgDistMm: number | null
  avgScore: number | null
  bias: TrainingStats['bias']
  sigmaMm: number | null
}
export interface ExpectedRow {
  label: string
  avgScore: number
  hitProb: number
}
export interface Trend {
  slopeMmPerRound: number
  verdict: 'improving' | 'steady' | 'worsening'
}
export interface Halves {
  first: { darts: number; hitRate: number; avgDistMm: number }
  second: { darts: number; hitRate: number; avgDistMm: number }
}

export interface SessionReport {
  stats: TrainingStats
  hitCi: { low: number; high: number } | null
  rounds: RoundPoint[]
  bestRound: RoundPoint | null
  worstRound: RoundPoint | null
  radial: {
    medianMm: number
    p90Mm: number
    maxMm: number
    hist: Histogram
  } | null
  ellipse: Ellipse | null
  byDart: DartSlotStats[]
  halves: Halves | null
  landings: LandingShare[]
  perTarget: TargetRow[]
  trend: Trend | null
  longestHitStreak: number
  /** A körök hány százalékában volt legalább két találat. */
  consistency: number | null
  expected: { rows: ExpectedRow[]; best: string | null; sigmaMm: number } | null
  /** Hány másodperc / nyíl az edzés tempója (ha ismert az időtartam). */
  secondsPerDart: number | null
}

function quantile(sorted: readonly number[], q: number): number {
  if (sorted.length === 0) return 0
  const i = (sorted.length - 1) * q
  const lo = Math.floor(i)
  const hi = Math.ceil(i)
  const a = sorted[lo] ?? 0
  const b = sorted[hi] ?? 0
  return a + (b - a) * (i - lo)
}

const chronological = (darts: readonly TrainingDart[]) =>
  [...darts].sort((a, b) => a.round - b.round || a.dartIndex - b.dartIndex)

function dist(d: TrainingDart): number {
  return mm(Math.hypot(d.landing.x - d.aim.x, d.landing.y - d.aim.y))
}

function histogram(distances: readonly number[], maxMm: number): Histogram {
  const binMm = maxMm > 120 ? 10 : 5
  const top = Math.max(binMm * 4, Math.ceil(maxMm / binMm) * binMm)
  const bins: Histogram['bins'] = []
  for (let from = 0; from < top; from += binMm)
    bins.push({ from, to: from + binMm, count: 0 })
  for (const d of distances) {
    const i = Math.min(bins.length - 1, Math.floor(d / binMm))
    const b = bins.at(i)
    if (b) b.count += 1
  }
  return { binMm, bins }
}

/** Egyszerű, determinisztikus véletlen (mulberry32), hogy a "várható pont" ne ugráljon újrarajzoláskor. */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const EXPECT_TARGETS: AimTarget[] = [
  { ring: 'T', number: 20 },
  { ring: 'T', number: 19 },
  { ring: 'T', number: 18 },
  { ring: 'T', number: 17 },
  { ring: 'DB', number: null },
  { ring: 'D', number: 20 },
  { ring: 'D', number: 16 },
  { ring: 'D', number: 8 },
]

/** Mennyit ér a szórásod: egy kör Gauss-szórású dobás várható pontja és találati esélye a gyakori célokra (az eltolódást nem számolva). */
export function expectedForSigma(
  sigmaMm: number,
  samples = 5000,
  seed = 7,
): { rows: ExpectedRow[]; best: string | null } {
  const s = sigmaMm / R
  const next = rng(seed)
  const gauss = () =>
    Math.sqrt(-2 * Math.log(Math.max(next(), 1e-9))) *
    Math.cos(2 * Math.PI * next())
  const rows: ExpectedRow[] = []
  for (const t of EXPECT_TARGETS) {
    const p = targetPoint(t)
    let score = 0
    let hits = 0
    for (let i = 0; i < samples; i++) {
      const h = hitAt(p.x + s * gauss(), p.y + s * gauss())
      score += h.value
      if (h.ring === t.ring && h.number === t.number) hits += 1
    }
    rows.push({
      label: aimLabel(t),
      avgScore: score / samples,
      hitProb: hits / samples,
    })
  }
  const best = rows.reduce<ExpectedRow | null>(
    (m, r) => (!m || r.avgScore > m.avgScore ? r : m),
    null,
  )
  return { rows, best: best?.label ?? null }
}

/** A teljes kiértékelés. `durationMs`: az edzés időtartama (ha ismert). */
export function analyze(
  darts: readonly TrainingDart[],
  durationMs: number | null = null,
): SessionReport {
  const ordered = chronological(darts)
  const stats = trainingStats(ordered)
  const n = ordered.length
  const distances = ordered.map(dist)
  const sortedDist = [...distances].sort((a, b) => a - b)
  const maxMm = sortedDist.at(-1) ?? 0

  // Körönként
  const rows = roundsOf(ordered)
  const rounds: RoundPoint[] = []
  let cumHits = 0
  let cumDarts = 0
  let cumDist = 0
  const upTo: TrainingDart[] = []
  for (const r of rows) {
    cumHits += r.hits
    cumDarts += r.darts.length
    const rd = r.darts.map(dist)
    cumDist += rd.reduce((a, b) => a + b, 0)
    upTo.push(...r.darts)
    rounds.push({
      round: r.round,
      darts: r.darts.length,
      hits: r.hits,
      total: r.total,
      avgDistMm: mean(rd),
      cumHitRate: cumHits / cumDarts,
      cumAvgDistMm: cumDist / cumDarts,
      sigmaMm: trainingStats(upTo).sigmaMm,
    })
  }
  const bestRound = rounds.length
    ? rounds.reduce((m, r) =>
        r.total > m.total || (r.total === m.total && r.hits > m.hits) ? r : m,
      )
    : null
  const worstRound =
    rounds.length > 1
      ? rounds.reduce((m, r) =>
          r.total < m.total || (r.total === m.total && r.hits < m.hits) ? r : m,
        )
      : null

  // Dobás-sorszám szerint (1., 2., 3. nyíl)
  const byDart: DartSlotStats[] = [0, 1, 2].map((index) => {
    const ds = ordered.filter((d) => d.dartIndex === index)
    return {
      index,
      n: ds.length,
      hitRate: ds.length ? ds.filter(isHit).length / ds.length : null,
      avgDistMm: ds.length ? mean(ds.map(dist)) : null,
      avgScore: ds.length ? mean(ds.map((d) => d.landing.value)) : null,
    }
  })

  // Első / második fél
  let halves: Halves | null = null
  if (n >= 12) {
    const half = Math.floor(n / 2)
    const a = ordered.slice(0, half)
    const b = ordered.slice(half)
    const f = (xs: TrainingDart[]) => ({
      darts: xs.length,
      hitRate: xs.filter(isHit).length / xs.length,
      avgDistMm: mean(xs.map(dist)),
    })
    halves = { first: f(a), second: f(b) }
  }

  // Hova estek a nyilak
  const counts = new Map<string, { count: number; hits: number }>()
  for (const d of ordered) {
    const label = d.landing.ring === 'MISS' ? 'Off board' : hitLabel(d.landing)
    const c = counts.get(label) ?? { count: 0, hits: 0 }
    c.count += 1
    if (isHit(d)) c.hits += 1
    counts.set(label, c)
  }
  const sortedLandings = [...counts.entries()].sort(
    (a, b) => b[1].count - a[1].count,
  )
  const landings: LandingShare[] = sortedLandings
    .slice(0, 8)
    .map(([label, c]) => ({
      label,
      count: c.count,
      share: c.count / n,
      hit: c.hits * 2 > c.count,
    }))
  const rest = sortedLandings.slice(8).reduce((s, [, c]) => s + c.count, 0)
  if (rest > 0)
    landings.push({ label: 'Other', count: rest, share: rest / n, hit: false })

  // Célonként
  const perTarget: TargetRow[] = []
  const labelOf = (d: TrainingDart) => aimLabel(d.aim)
  const groups = new Map<string, TrainingDart[]>()
  for (const d of ordered)
    groups.set(labelOf(d), [...(groups.get(labelOf(d)) ?? []), d])
  for (const [label, ds] of groups) {
    const s = trainingStats(ds, 8)
    perTarget.push({
      label,
      darts: ds.length,
      hitRate: s.hitRate,
      avgDistMm: s.avgDistMm,
      avgScore: s.avgScore,
      bias: s.bias,
      sigmaMm: s.sigmaMm,
    })
  }
  perTarget.sort((a, b) => b.darts - a.darts)

  // Trend (körönkénti átlagos távolság egyenesének meredeksége)
  let trend: Trend | null = null
  if (rounds.length >= 6) {
    const xs = rounds.map((_, i) => i)
    const ys = rounds.map((r) => r.avgDistMm)
    const mxv = mean(xs)
    const myv = mean(ys)
    let num = 0
    let den = 0
    for (let i = 0; i < xs.length; i++) {
      num += ((xs[i] ?? 0) - mxv) * ((ys[i] ?? 0) - myv)
      den += ((xs[i] ?? 0) - mxv) ** 2
    }
    const slope = den > 0 ? num / den : 0
    trend = {
      slopeMmPerRound: slope,
      verdict:
        slope < -0.3 ? 'improving' : slope > 0.3 ? 'worsening' : 'steady',
    }
  }

  // Találat-sorozat és egyenletesség
  let streak = 0
  let best = 0
  for (const d of ordered) {
    streak = isHit(d) ? streak + 1 : 0
    best = Math.max(best, streak)
  }
  const full = rows.filter((r) => r.darts.length === 3)
  const consistency = full.length
    ? full.filter((r) => r.hits >= 2).length / full.length
    : null

  const sigma = stats.sigmaMm
  const exp = sigma !== null ? expectedForSigma(sigma) : null

  return {
    stats,
    hitCi: wilson(stats.hits, n),
    rounds,
    bestRound,
    worstRound,
    radial: n
      ? {
          medianMm: quantile(sortedDist, 0.5),
          p90Mm: quantile(sortedDist, 0.9),
          maxMm,
          hist: histogram(distances, maxMm),
        }
      : null,
    ellipse: errorEllipse(ordered),
    byDart,
    halves,
    landings,
    perTarget,
    trend,
    longestHitStreak: best,
    consistency,
    expected:
      exp && sigma !== null
        ? { rows: exp.rows, best: exp.best, sigmaMm: sigma }
        : null,
    secondsPerDart: durationMs !== null && n > 0 ? durationMs / 1000 / n : null,
  }
}

/** Egy cél (a tábla-ábrához): a középpontja. */
export const targetCentre = (t: AimTarget) => aimAt(t)
export { sameTarget, targetsOf }
