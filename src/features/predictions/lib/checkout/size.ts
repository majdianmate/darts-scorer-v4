import { betaCurve, GRID_N, GRID_X, normalize } from '../curve'
import type { Curve } from '../curve'
import { choose } from '../match-length'
import type { CheckoutPlayer, FinishCount } from './types'

/** Hány képzelt kiszállóval húzzuk a játékos "melyik maradékról száll ki" eloszlását mindenkiéhez (kevés saját kiszállónál ne a zaj döntsön). */
export const SIZE_STRENGTH = 10

/** A piacon felkínálható esély-sáv: ezen kívüli kimenetelt a rendszer nem kínálná (túl biztos vagy túl ritka). */
export const OFFER_BAND = { min: 0.05, max: 0.9 } as const

export type Op = '<' | '<=' | '=' | '>=' | '>'
export type Kind = 'any' | 'highest'

export const OP_LABELS: Record<Op, string> = { '<': '<', '<=': '≤', '=': '=', '>=': '≥', '>': '>' }

/** A két piactípus megengedett műveletei: a "legnagyobb kiszálló" egyetlen számra, ezért nincs "=". */
export const KIND_OPS: Record<Kind, Op[]> = {
  any: ['<', '<=', '=', '>=', '>'],
  highest: ['<', '<=', '>=', '>'],
}

export interface Market {
  kind: Kind
  op: Op
  x: number
}

const test = (op: Op, v: number, x: number): boolean => (op === '<' ? v < x : op === '<=' ? v <= x : op === '=' ? v === x : op === '>=' ? v >= x : v > x)

/**
 * A piac átfordítva egyetlen kérdésre: "van-e a meccsen legalább egy kiszálló a TARTOMÁNYBAN" (igen), vagy ennek az ellenkezője (`negate`).
 * - "Legalább egy kiszálló (művelet) X": a tartomány maga a feltétel.
 * - "Legnagyobb kiszálló ≥ / > X": ugyanaz, mint a legalább egy ≥ / > X.
 * - "Legnagyobb kiszálló < / ≤ X": nincs egyetlen kiszálló sem az X fölötti tartományban (a kiszálló nélküli meccs is "alatta" van).
 */
export function resolveMarket(m: Market): { inRegion: (v: number) => boolean; negate: boolean } {
  if (m.kind === 'any') return { inRegion: (v) => test(m.op, v, m.x), negate: false }
  if (m.op === '>=' || m.op === '>') return { inRegion: (v) => test(m.op, v, m.x), negate: false }
  return { inRegion: (v) => (m.op === '<' ? v >= m.x : v > m.x), negate: true }
}

/** Hány leget nyer a játékos egy "first to n" meccsen, ha egy legen `q` eséllyel nyer: a 0..n legszám valószínűségei. */
export function legsWonDistribution(q: number, n: number): number[] {
  const out = new Array<number>(n + 1).fill(0)
  for (let j = 0; j < n; j++) out[n] = (out[n] ?? 0) + choose(n - 1 + j, j) * q ** n * (1 - q) ** j
  for (let k = 0; k < n; k++) out[k] = (out[k] ?? 0) + choose(n - 1 + k, k) * (1 - q) ** n * q ** k
  return out
}

/** A leg-nyerési esély görbéjéhez tartozó legszám-eloszlások, előre kiszámolva (minden rácspontra), hogy több piac újrahasznosítsa. */
export interface LegGrid {
  weights: Curve
  dists: number[][]
}

export function prepareLegs(qCurve: Curve, legsToWin: number): LegGrid {
  return { weights: qCurve, dists: GRID_X.map((q) => legsWonDistribution(q, legsToWin)) }
}

/**
 * Egy kiszálló "a tartományban van" tömegének bizonytalan eloszlása (Beta): a játékos saját sikeres kiszállói a tartományban és azon kívül,
 * mindenki kiszállóinak arányából (`SIZE_STRENGTH` képzelt kiszállónyi súllyal) kiinduló feltevéssel. Null, ha sem a játékosnak, sem másnak nincs adata.
 */
export function regionMassParams(player: CheckoutPlayer, population: readonly FinishCount[], inRegion: (v: number) => boolean): { alpha: number; beta: number } | null {
  let own = 0
  let ownIn = 0
  for (const c of player.byValue) {
    own += c.hits
    if (inRegion(c.x)) ownIn += c.hits
  }
  let all = 0
  let allIn = 0
  for (const c of population) {
    all += c.hits
    if (inRegion(c.x)) allIn += c.hits
  }
  const prior = all > 0 ? allIn / all : own > 0 ? ownIn / own : null
  if (prior === null) return null
  return { alpha: Math.max(0.05, SIZE_STRENGTH * prior + ownIn), beta: Math.max(0.05, SIZE_STRENGTH * (1 - prior) + own - ownIn) }
}

/** Az átlagos játékos: ugyanaz, de csak a mindenki-adatból (szűk görbe, mert sok kiszálló van mögötte). */
export function populationMassParams(population: readonly FinishCount[], inRegion: (v: number) => boolean): { alpha: number; beta: number } | null {
  let all = 0
  let allIn = 0
  for (const c of population) {
    all += c.hits
    if (inRegion(c.x)) allIn += c.hits
  }
  if (all === 0) return null
  const strength = Math.min(all, 2000)
  const p = allIn / all
  return { alpha: Math.max(0.05, strength * p), beta: Math.max(0.05, strength * (1 - p)) }
}

/** Hány kiszállója (saját / mindenki) esik a tartományba: [találat a tartományban, összes találat]. */
export function regionShares(player: CheckoutPlayer, population: readonly FinishCount[], inRegion: (v: number) => boolean): { own: [number, number]; all: [number, number] } {
  const count = (list: readonly FinishCount[]): [number, number] => {
    let inside = 0
    let total = 0
    for (const c of list) {
      total += c.hits
      if (inRegion(c.x)) inside += c.hits
    }
    return [inside, total]
  }
  return { own: count(player.byValue), all: count(population) }
}

/**
 * A piac esélyének görbéje. Két bizonytalan dolog van benne, mindkettő görbe:
 *  - a játékos leg-nyerési esélye (a `legs` rácsa), ebből a meccsen nyert legek száma k;
 *  - annak az esélye, hogy egy kiszállója a tartományba esik (c, Beta).
 * Ha k leget nyer, legalább egy tartománybeli kiszálló esélye 1 − (1 − c)^k. A két görbe minden párosítását végigvesszük.
 */
export function marketCurve(legs: LegGrid, mass: { alpha: number; beta: number }, negate: boolean): Curve {
  const cCurve = betaCurve(mass.alpha, mass.beta)
  const maxK = (legs.dists[0]?.length ?? 1) - 1
  const noneIn = GRID_X.map((c) => Array.from({ length: maxK + 1 }, (_, k) => (1 - c) ** k))
  const bins = new Array<number>(GRID_N).fill(0)
  for (let i = 0; i < GRID_N; i++) {
    const dist = legs.dists[i] ?? []
    const wi = legs.weights[i] ?? 0
    for (let j = 0; j < GRID_N; j++) {
      const none = noneIn[j] ?? []
      let e = 0
      for (let k = 1; k <= maxK; k++) e += (dist[k] ?? 0) * (1 - (none[k] ?? 0))
      if (negate) e = 1 - e
      const pos = Math.min(GRID_N - 1, Math.max(0, e * GRID_N - 0.5))
      const lo = Math.floor(pos)
      const frac = pos - lo
      const hi = Math.min(GRID_N - 1, lo + 1)
      const w = wi * (cCurve[j] ?? 0)
      bins[lo] = (bins[lo] ?? 0) + w * (1 - frac)
      bins[hi] = (bins[hi] ?? 0) + w * frac
    }
  }
  return normalize(bins)
}

/** A piac mondatban (a felülethez). */
export function describeMarket(m: Market, playerName: string, legsToWin: number): string {
  const what = m.kind === 'any' ? `at least one checkout ${OP_LABELS[m.op]} ${m.x}` : `highest checkout ${OP_LABELS[m.op]} ${m.x}`
  return `${playerName}: ${what} in a first-to-${legsToWin} match`
}
