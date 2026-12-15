import type { SimResult } from './run'

export interface PlayerSummary {
  /** A szimulált meccsek összesített 3 nyilas átlaga. */
  average: number
  /** Kiszállások / kiszállási lehetőségek (a meccs-statisztika checkout %-a), 0–100; null, ha nem volt lehetőség. */
  checkoutRate: number | null
  /** Átlagosan hány leget nyer egy meccsen. */
  legsPerMatch: number
  /** Átlagosan hány nyilat dob egy meccsen. */
  dartsPerMatch: number
}

export interface SimSummary {
  players: [PlayerSummary, PlayerSummary]
  /** Átlagos legszám egy meccsen (mindkét fél). */
  legsPerMatch: number
  /** Átlagosan hányszor kellett újrapróbálni egy leget a kisorsolt győztes eléréséhez (1 = soha). */
  triesPerLeg: number
}

/** A szimulált meccsek átlagos mutatói (az ellenőrző panelhez: a játékos valódi számaival vethetők össze). */
export function summarize(sim: SimResult): SimSummary {
  const { store, counters } = sim
  const one = (p: number): PlayerSummary => {
    let points = 0
    let darts = 0
    let hits = 0
    let chances = 0
    let legs = 0
    for (let i = 0; i < store.count; i++) {
      const at = 2 * i + p
      points += store.points[at] ?? 0
      darts += store.darts[at] ?? 0
      hits += store.checkoutCount[at] ?? 0
      chances += store.chances[at] ?? 0
      legs += store.legs[at] ?? 0
    }
    return {
      average: darts > 0 ? (points * 3) / darts : 0,
      checkoutRate: chances > 0 ? (hits / chances) * 100 : null,
      legsPerMatch: legs / store.count,
      dartsPerMatch: darts / store.count,
    }
  }
  const a = one(0)
  const b = one(1)
  return { players: [a, b], legsPerMatch: a.legsPerMatch + b.legsPerMatch, triesPerLeg: counters.legs > 0 ? counters.attempts / counters.legs : 1 }
}
