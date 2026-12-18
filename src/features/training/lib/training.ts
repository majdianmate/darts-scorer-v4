import { aimLabel } from '#/features/match/lib/board'
import type { AimTarget, BoardAim, BoardHit } from '#/features/match/lib/board'

/** Edzés-szabályok: tiszta függvények. A pozíciók tábla-sugárban (közép 0,0; az y lefelé nő). */

export const BOARD_RADIUS_MM = 170
/** A szórást egy edzésben ennyi nyíltól mutatjuk, a modellben MODEL_SIGMA_MIN-től. */
export const SESSION_SIGMA_MIN = 12
export const MODEL_SIGMA_MIN = 30

export type TrainingMode = 'FREE' | 'TARGET'

export interface Landing extends BoardHit {
  x: number
  y: number
}
export interface TrainingDart {
  round: number
  dartIndex: number
  /** Csak célzott gyakorlásban: az adott blokk rögzített célja. */
  target?: AimTarget
  aim: BoardAim
  landing: Landing
  createdAt: number
}
export interface TrainingSession {
  id: string
  mode: TrainingMode
  startedAt: number
  endedAt: number | null
  darts: TrainingDart[]
}
export interface TrainingSessionSummary {
  id: string
  mode: TrainingMode
  startedAt: number
  endedAt: number | null
  darts: number
  rounds: number
  hitRate: number | null
  avgDistMm: number | null
  /** A használt célok (célzott gyakorlásnál), a használat sorrendjében. */
  targets: AimTarget[]
}

export const sameTarget = (a: AimTarget, b: AimTarget) =>
  a.ring === b.ring && a.number === b.number

/** Találat: a nyíl abba a szegmensbe és gyűrűbe esett, amire célzott. */
export function isHit(d: TrainingDart): boolean {
  return d.landing.ring === d.aim.ring && d.landing.number === d.aim.number
}

export interface TrainingStats {
  darts: number
  hits: number
  hitRate: number | null
  avgScore: number | null
  avgDistMm: number | null
  /** Az átlagos eltolódás a céltól. */
  bias: { rightMm: number; upMm: number } | null
  /** Az átlagos eltolódás tábla-sugárban (rajzoláshoz). */
  mean: { x: number; y: number } | null
  sigmaMm: number | null
}

export function trainingStats(
  darts: readonly TrainingDart[],
  sigmaMin = SESSION_SIGMA_MIN,
): TrainingStats {
  const n = darts.length
  if (n === 0)
    return {
      darts: 0,
      hits: 0,
      hitRate: null,
      avgScore: null,
      avgDistMm: null,
      bias: null,
      mean: null,
      sigmaMm: null,
    }
  let hits = 0
  let score = 0
  let dist = 0
  let sx = 0
  let sy = 0
  for (const d of darts) {
    const dx = d.landing.x - d.aim.x
    const dy = d.landing.y - d.aim.y
    if (isHit(d)) hits += 1
    score += d.landing.value
    dist += Math.hypot(dx, dy)
    sx += dx
    sy += dy
  }
  const mx = sx / n
  const my = sy / n
  let sigmaMm: number | null = null
  if (n >= Math.max(2, sigmaMin)) {
    let sq = 0
    for (const d of darts)
      sq +=
        (d.landing.x - d.aim.x - mx) ** 2 + (d.landing.y - d.aim.y - my) ** 2
    // Tengelyenkénti (közös) szórás az átlagos becsapódási pont körül.
    sigmaMm = Math.sqrt(sq / (2 * (n - 1))) * BOARD_RADIUS_MM
  }
  return {
    darts: n,
    hits,
    hitRate: hits / n,
    avgScore: score / n,
    avgDistMm: (dist / n) * BOARD_RADIUS_MM,
    bias: { rightMm: mx * BOARD_RADIUS_MM, upMm: -my * BOARD_RADIUS_MM },
    mean: { x: mx, y: my },
    sigmaMm,
  }
}

export function biasLabel(b: { rightMm: number; upMm: number }): string {
  const h = `${Math.abs(b.rightMm).toFixed(1)} mm ${b.rightMm < 0 ? 'left' : 'right'}`
  const v = `${Math.abs(b.upMm).toFixed(1)} mm ${b.upMm < 0 ? 'down' : 'up'}`
  return `${h}, ${v}`
}

export const fmtMm = (v: number | null, d = 1) =>
  v === null ? '—' : `${v.toFixed(d)} mm`
export const fmtCm = (v: number | null) =>
  v === null ? '' : `${(v / 10).toFixed(1)} cm`
export const fmtPct = (v: number | null, d = 0) =>
  v === null ? '—' : `${(v * 100).toFixed(d)}%`
export const fmtNum = (v: number | null, d = 1) =>
  v === null ? '—' : v.toFixed(d)
export const fmtDuration = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const mm = String(m).padStart(h > 0 ? 2 : 1, '0')
  return h > 0
    ? `${h}:${mm}:${String(sec).padStart(2, '0')}`
    : `${mm}:${String(sec).padStart(2, '0')}`
}

export interface TrainingRound {
  round: number
  darts: TrainingDart[]
  total: number
  hits: number
}
export function roundsOf(darts: readonly TrainingDart[]): TrainingRound[] {
  const map = new Map<number, TrainingDart[]>()
  for (const d of darts) map.set(d.round, [...(map.get(d.round) ?? []), d])
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([round, ds]) => {
      const sorted = [...ds].sort((a, b) => a.dartIndex - b.dartIndex)
      return {
        round,
        darts: sorted,
        total: sorted.reduce((s, d) => s + d.landing.value, 0),
        hits: sorted.filter(isHit).length,
      }
    })
}
export const nextRound = (darts: readonly TrainingDart[]) =>
  darts.reduce((m, d) => Math.max(m, d.round), 0) + 1

/** Egy kör pontosan három nyíl, kivéve ha a játékos kifejezetten részleges kört ment. */
export function canSubmitRound(filled: number, partial: boolean): boolean {
  return filled === 3 || (partial && filled > 0 && filled < 3)
}

/** Egy edzés különböző céljai, az első használat sorrendjében. */
export function targetsOf(darts: readonly TrainingDart[]): AimTarget[] {
  const out: AimTarget[] = []
  for (const d of darts) {
    const t = d.target
    if (t && !out.some((o) => sameTarget(o, t)))
      out.push({ ring: t.ring, number: t.number })
  }
  return out
}
export function modeLabel(s: {
  mode: TrainingMode
  targets: readonly AimTarget[]
}): string {
  if (s.mode === 'FREE') return 'FREE'
  const first = s.targets.at(0)
  if (!first) return 'TARGET'
  return `TARGET ${aimLabel(first)}${s.targets.length > 1 ? ` +${s.targets.length - 1}` : ''}`
}

/** A legutóbbi célok elöl, különbözőek, legfeljebb öt. */
export function pushRecentTarget(
  list: readonly AimTarget[],
  t: AimTarget,
): AimTarget[] {
  return [
    { ring: t.ring, number: t.number },
    ...list.filter((o) => !sameTarget(o, t)),
  ].slice(0, 5)
}
