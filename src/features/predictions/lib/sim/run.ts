import { quantile } from '../curve'
import type { Curve } from '../curve'
import { newCounters, newScratch, createStore, playMatch } from './match'
import type { MatchSetup, ScenarioStore, SimCounters } from './match'
import { drawParams } from './params'
import type { PlayerBase } from './params'
import { makeRand } from './rng'

export interface SimInput {
  setup: MatchSetup
  a: PlayerBase
  b: PlayerBase
  /** Az A játékos leg-nyerési esélyének görbéje (a Win modell kimenetéből): a bizonytalanságot ebből húzzuk. */
  legCurve: Curve
  /** Hány bizonytalansági húzás (leg-esély + paraméterek) és húzásonként hány meccs. */
  draws: number
  perDraw: number
  seed: number
}

export interface SimResult {
  setup: MatchSetup
  store: ScenarioStore
  draws: number
  perDraw: number
  /** Az egyes húzások leg-nyerési esélye. */
  legChances: Float64Array
  counters: SimCounters
  ms: number
}

/**
 * A szimuláció: `draws` húzás, mindegyikben egy leg-nyerési esély (a görbéből, egyenletesen rétegezve) és egy paraméter-készlet
 * (a pontszám-eloszlások és kiszállási esélyek posterior mintája), és ezekkel `perDraw` meccs. A mag rögzített, ezért ugyanarra a bemenetre
 * mindig ugyanaz jön ki. Húzásonként ad vissza a vezérlést a böngészőnek, hogy az oldal ne fagyjon le.
 */
export async function runSimulation(input: SimInput, onProgress?: (done: number, total: number) => void): Promise<SimResult> {
  const started = performance.now()
  const { setup, draws, perDraw } = input
  const store = createStore(draws * perDraw, setup.legsToWin)
  const counters = newCounters()
  const scratch = newScratch()
  const legChances = new Float64Array(draws)
  let lastYield = performance.now()

  for (let d = 0; d < draws; d++) {
    const rand = makeRand((input.seed + Math.imul(d + 1, 0x9e3779b1)) >>> 0)
    const q = Math.min(0.999, Math.max(0.001, quantile(input.legCurve, (d + 0.5) / draws)))
    legChances[d] = q
    const pa = drawParams(input.a, rand)
    const pb = drawParams(input.b, rand)
    for (let k = 0; k < perDraw; k++) playMatch(store, d * perDraw + k, setup, pa, pb, q, rand, scratch, counters)
    if (performance.now() - lastYield > 40) {
      onProgress?.(d + 1, draws)
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
      lastYield = performance.now()
    }
  }
  onProgress?.(draws, draws)
  return { setup, store, draws, perDraw, legChances, counters, ms: performance.now() - started }
}
