import { quantile } from '../curve'
import type { Curve } from '../curve'
import { createStore, newCounters } from './match'
import type { MatchSetup } from './match'
import { makeRand } from './rng'
import type { SimResult } from './run'

/**
 * Csak a leg-eredmények szimulációja (kör szintű részletek nélkül): ha nincs elég adat vagy támogatás a kör szintű szimulációhoz
 * (csapatos meccs, nem double-out ...), a győztes és a leg-eredmény piacok így is ugyanabból a leg-nyerési görbéből számolódnak.
 * Csak a `winner`, `legsWon` és `legScore` piacok értelmezettek rajta.
 */
export function runLegsOnly(setup: MatchSetup, legCurve: Curve, draws: number, perDraw: number, seed: number): SimResult {
  const started = performance.now()
  const store = createStore(draws * perDraw, setup.legsToWin)
  const legChances = new Float64Array(draws)
  const n = setup.legsToWin
  for (let d = 0; d < draws; d++) {
    const rand = makeRand((seed + Math.imul(d + 1, 0x9e3779b1)) >>> 0)
    const q = Math.min(0.999, Math.max(0.001, quantile(legCurve, (d + 0.5) / draws)))
    legChances[d] = q
    for (let k = 0; k < perDraw; k++) {
      const i = d * perDraw + k
      let a = 0
      let b = 0
      while (a < n && b < n) {
        if (rand() < q) a += 1
        else b += 1
      }
      store.legs[2 * i] = a
      store.legs[2 * i + 1] = b
    }
  }
  return { setup, store, draws, perDraw, legChances, counters: newCounters(), ms: performance.now() - started }
}
