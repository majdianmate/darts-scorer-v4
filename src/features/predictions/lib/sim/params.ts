import { canCheckOutInVisit } from '#/features/match/lib/stats/finish'
import { priorFor } from '../checkout/prior'
import { exact } from '../checkout/pool'
import type { CheckoutPlayer } from '../checkout/types'
import { betaSample, gamma } from './rng'
import type { Rand } from './rng'
import { MAX_VISIT } from './types'
import type { SimPlayer, SimPopulation } from './types'

/** Hány képzelt környi erősséggel húzzuk a játékos pontszám-eloszlását mindenkiéhez (kevés adatnál az átlag felé). */
export const SCORE_STRENGTH = 30
/** Hány képzelt körrel húzzuk a kiszállás esélyét az adott maradékról a mindenki-alapú kiindulás felé (ugyanaz, mint a Checkout modellnél). */
export const FINISH_STRENGTH = 8
/** Hány képzelt kiszálló körrel húzzuk a kiszálló kör nyílszám-eloszlását mindenkiéhez. */
export const DARTS_STRENGTH = 10

/** Kiszállható-e a maradék egy körben (double out): 2–170, a bogey számok kivételével. Előre kiszámolva az indexeléshez. */
export const CHECKABLE: Uint8Array = Uint8Array.from({ length: 171 }, (_, r) => (r >= 2 && canCheckOutInVisit(r, 'DOUBLE') ? 1 : 0))

/** A játékos adataiból egyszer kiszámolt "kiinduló" paraméterek; ezekből húzunk minden szimulációs körben (bizonytalanság). */
export interface PlayerBase {
  scoreAlpha: Float64Array
  finishAlpha: Float64Array
  finishBeta: Float64Array
  /** A kiszálló kör nyílszám-eloszlása: 1 nyíl, legfeljebb 2 nyíl esélye (a maradék 3). */
  dartsCum1: number
  dartsCum2: number
}

/** Egy szimulációs húzás paraméterei egy játékosra: ebből generáljuk a köreit. */
export interface PlayerParams {
  /** A kör pontszámának kumulált eloszlása (0–180). */
  cum: Float64Array
  /** Annak esélye, hogy a kör kiszáll, ha kiszállható maradékról indul (index: maradék). */
  pFinish: Float64Array
  dartsCum1: number
  dartsCum2: number
}

const sum = (xs: readonly number[]) => xs.reduce((a, v) => a + v, 0)

/** A játékos (vagy, ha nincs adata, csak mindenki) alap-paraméterei. */
export function prepareBase(player: SimPlayer | null, population: SimPopulation): PlayerBase {
  const own = player?.profile
  const popScores = population.profile.scores
  const popTotal = sum(popScores)
  const scoreAlpha = new Float64Array(MAX_VISIT + 1)
  for (let s = 0; s <= MAX_VISIT; s++) {
    const prior = popTotal > 0 ? (SCORE_STRENGTH * (popScores[s] ?? 0)) / popTotal : 0.05
    scoreAlpha[s] = prior + (own?.scores[s] ?? 0) + 1e-4
  }

  const checkoutPlayer: CheckoutPlayer = player ?? { id: '', name: '', username: '', image: null, byValue: [], matchesFound: 0, matchesUsed: 0 }
  const finishAlpha = new Float64Array(171)
  const finishBeta = new Float64Array(171)
  for (let r = 2; r <= 170; r++) {
    if (!CHECKABLE[r]) continue
    const mean = priorFor(checkoutPlayer, population.byValue, r)?.mean ?? 0.02
    const c = exact(checkoutPlayer.byValue, r)
    finishAlpha[r] = mean * FINISH_STRENGTH + c.hits
    finishBeta[r] = (1 - mean) * FINISH_STRENGTH + c.attempts - c.hits
  }

  const popDarts = population.profile.finishDarts
  const popDartsTotal = sum(popDarts)
  const ownDarts = own?.finishDarts ?? [0, 0, 0]
  const ownDartsTotal = sum(ownDarts)
  const shares = popDarts.map((d, k) => (popDartsTotal > 0 ? d / popDartsTotal : [0.3, 0.4, 0.3][k] ?? 0.33))
  const p = shares.map((s, k) => ((ownDarts[k] ?? 0) + DARTS_STRENGTH * s) / (ownDartsTotal + DARTS_STRENGTH))
  return { scoreAlpha, finishAlpha, finishBeta, dartsCum1: p[0] ?? 0.3, dartsCum2: (p[0] ?? 0.3) + (p[1] ?? 0.4) }
}

/** Egy húzás: a bizonytalan paraméterek (a pontszám-eloszlás és a kiszállási esélyek) egy lehetséges értéke. */
export function drawParams(base: PlayerBase, rand: Rand): PlayerParams {
  const cum = new Float64Array(MAX_VISIT + 1)
  let total = 0
  for (let s = 0; s <= MAX_VISIT; s++) {
    total += gamma(rand, base.scoreAlpha[s] ?? 1e-4)
    cum[s] = total
  }
  for (let s = 0; s <= MAX_VISIT; s++) cum[s] = (cum[s] ?? 0) / total
  const pFinish = new Float64Array(171)
  for (let r = 2; r <= 170; r++) {
    if (CHECKABLE[r]) pFinish[r] = betaSample(rand, base.finishAlpha[r] ?? 1, base.finishBeta[r] ?? 1)
  }
  return { cum, pFinish, dartsCum1: base.dartsCum1, dartsCum2: base.dartsCum2 }
}
