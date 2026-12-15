import { minCheckoutDarts } from '#/features/match/engine/checkout'
import type { OutMode } from '#/features/match/engine/checkout'
import { canCheckOutInVisit } from '#/features/match/lib/stats/finish'
import { curveStats } from '../curve'
import type { PredictionEngine } from '../engine'
import { exact } from './pool'
import type { CheckoutInput, CheckoutPlayer, FinishCount } from './types'

/** Egy kiszállható maradék a profilon. */
export interface ProfilePoint {
  x: number
  /** A kevert becslés átlaga és 90%-os tartománya; null, ha egyik modellnek sincs adata. */
  mean: number | null
  low: number | null
  high: number | null
  /** A játékos saját, pontosan erről a maradékról indult körei (a nyers adat). */
  attempts: number
  hits: number
}

/** A legnagyobb kiszállható maradék a szabály szerint (double outnál 170). */
export const maxCheckout = (outMode: OutMode): number => (outMode === 'DOUBLE' ? 170 : 180)

/** Kiszállható-e a maradék egy körben ezzel a szabállyal. */
export const isCheckable = (x: number, outMode: OutMode): boolean => Number.isInteger(x) && x >= 2 && x <= maxCheckout(outMode) && canCheckOutInVisit(x, outMode) && minCheckoutDarts(x, outMode) !== null

/**
 * A játékos kiszálló profilja: minden kiszállható maradékra (2-től 170-ig) a kevert becslés.
 * Ahol nincs saját adat a maradékról, a hasonló és az azonos típusú maradékokból jön a becslés, így a profilon nincs lyuk.
 */
export function checkoutProfile(engine: PredictionEngine<CheckoutInput>, player: CheckoutPlayer, outMode: OutMode, population: FinishCount[]): ProfilePoint[] {
  const points: ProfilePoint[] = []
  for (let x = 2; x <= maxCheckout(outMode); x++) {
    if (!isCheckable(x, outMode)) continue
    const run = engine.run({ target: x, outMode, player, population })
    const stats = run.blended ? curveStats(run.blended) : null
    const own = exact(player.byValue, x)
    points.push({ x, mean: stats?.mean ?? null, low: stats?.low ?? null, high: stats?.high ?? null, attempts: own.attempts, hits: own.hits })
  }
  return points
}
