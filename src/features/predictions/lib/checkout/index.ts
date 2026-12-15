import { PredictionEngine } from '../engine'
import { ExactValueModel } from './models'
import type { CheckoutInput } from './types'

/**
 * A checkout-modellek SÚLYAI: ITT lehet fixálni őket (az oldalon csúszkákkal próbálgathatók, a "Copy as code" ebbe a formába másol).
 * 0 = a modell ki van kapcsolva.
 */
export const CHECKOUT_WEIGHTS = {
  exact: 1,
} as const

export type CheckoutModelId = keyof typeof CHECKOUT_WEIGHTS
export type CheckoutWeights = Record<CheckoutModelId, number>

/** A checkout-predikció motorja a megadott súlyokkal. Új modell = új osztály + egy sor itt. */
export function createCheckoutEngine(weights: CheckoutWeights = CHECKOUT_WEIGHTS): PredictionEngine<CheckoutInput> {
  return new PredictionEngine<CheckoutInput>([new ExactValueModel(weights.exact)])
}
