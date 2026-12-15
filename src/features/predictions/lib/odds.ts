import type { CurveStats } from './curve'

/** Egy kimenetel szorzói. */
export interface SideOdds {
  /** A kimenetel átlagos esélye (0–1). */
  probability: number
  /** Az árazáshoz használt esély: az átlag, a bizonytalanság terhével feljebb tolva (lásd `computeOdds`). */
  priced: number
  /** Árrés nélküli szorzó az átlagból: 1 / esély. */
  fair: number
  /** A felkínált szorzó: 1 / (árazott esély × (1 + árrés)). */
  offered: number
  /** A felkínált szorzót a felső korlát levágta. */
  capped: boolean
  /** A fair szorzó sávja a 90%-os tartományból: a kedvezőbb (magasabb) és a rosszabb (alacsonyabb) vég. */
  fairBest: number
  fairWorst: number
}

export const DEFAULT_MAX_ODDS = 25
/** Az alsó korlát: 1 alatti szorzó értelmetlen (a nyertes kevesebbet kapna, mint a tétje). */
export const MIN_ODDS = 1.01

function side(probability: number, lowP: number, highP: number, margin: number, loading: number, maxOdds: number): SideOdds {
  const p = Math.max(probability, 1e-6)
  // Bizonytalan becslésnél az esélyt a tartomány felső vége felé toljuk: a kevés adatú (széles) kimenetel szorzója így kisebb, a ház nem fizet túl.
  const priced = Math.min(0.999, Math.max(p, p + loading * (Math.max(highP, p) - p)))
  const offered = 1 / (priced * (1 + margin))
  return {
    probability,
    priced,
    fair: Math.max(MIN_ODDS, Math.min(maxOdds, 1 / p)),
    offered: Math.max(MIN_ODDS, Math.min(maxOdds, offered)),
    capped: offered > maxOdds,
    fairBest: Math.min(maxOdds, 1 / Math.max(lowP, 1e-6)),
    fairWorst: Math.min(maxOdds, 1 / Math.max(highP, 1e-6)),
  }
}

/**
 * A kevert görbe összefoglalójából (`stats`: az A kimenetel esélye) mindkét oldal szorzója.
 * Az átlagból számolunk, nem a csúcsból, mert a görbe aszimmetrikus lehet. A margó arányos.
 *
 * `loading` (0–1) a bizonytalanság terhe: 0 = az átlagot árazzuk, 1 = a 90%-os tartomány felső végét. Mindkét oldalra külön alkalmazzuk,
 * ezért ahol kevés az adat, a két oldal implikált esélyének összege nagyobb (a ház biztonsági tartaléka). `maxOdds` a felső korlát.
 */
export function computeOdds(stats: CurveStats, margin: number, loading = 0, maxOdds = DEFAULT_MAX_ODDS): { a: SideOdds; b: SideOdds; overround: number } {
  const a = side(stats.mean, stats.low, stats.high, margin, loading, maxOdds)
  const b = side(1 - stats.mean, 1 - stats.high, 1 - stats.low, margin, loading, maxOdds)
  return { a, b, overround: a.priced * (1 + margin) + b.priced * (1 + margin) }
}
