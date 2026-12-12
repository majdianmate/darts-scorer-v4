import { MULT_VALUE, type DartEntry, type OutMode } from '../visit-input'

const BOGEY = new Set([159, 162, 163, 165, 166, 168, 169])

/** Befejezhető-e a maradék egy körben (3 nyíllal). */
export const canCheckOutInVisit = (remaining: number, outMode: OutMode) =>
  outMode === 'DOUBLE' ? remaining <= 170 && !BOGEY.has(remaining) : remaining <= 180

/** Befejezhető-e a maradék egyetlen nyíllal. */
export function canFinishWithDart(remaining: number, outMode: OutMode): boolean {
  if (remaining <= 0) return false
  if (outMode === 'STRAIGHT') return remaining <= 20 || remaining === 25
  const double = (remaining <= 40 && remaining % 2 === 0) || remaining === 50
  return outMode === 'DOUBLE' ? double : double || (remaining <= 60 && remaining % 3 === 0)
}

/** Hány nyilat dobtak olyan maradékra, amit egy nyíllal be lehetett fejezni (checkout kísérletek). */
export function finishAttempts(darts: DartEntry[], remainingBefore: number, outMode: OutMode): number {
  let running = remainingBefore
  let count = 0
  for (const d of darts) {
    if (canFinishWithDart(running, outMode)) count++
    running -= d.value * MULT_VALUE[d.mult]
    if (running <= 0) break
  }
  return count
}