import { ALL_DARTS, dartPoints, type Dart } from './dart'

export type OutMode = 'DOUBLE' | 'STRAIGHT' | 'MASTER'

/** Befejezhető-e a leg ezzel a nyíllal a kiszálló szabály szerint. */
export function isFinishingDart(d: Dart, out: OutMode): boolean {
  if (out === 'STRAIGHT') return true
  if (out === 'DOUBLE') return d.mult === 'D'
  return d.mult === 'D' || d.mult === 'T'
}

const finishers = (out: OutMode) => ALL_DARTS.filter((d) => isFinishingDart(d, out) && dartPoints(d) > 0)

/** Az 1, 2 vagy 3 nyíllal elérhető összegek (bármilyen nyilak): a kör pontjának lehetőségei. */
const reachable: Set<number>[] = (() => {
  const sums: Set<number>[] = [new Set([0])]
  for (let k = 1; k <= 3; k++) {
    const next = new Set<number>()
    for (const s of sums[k - 1]!) for (const d of ALL_DARTS) next.add(s + dartPoints(d))
    sums.push(next)
  }
  return sums
})()

/** Lehet-e egy 3 nyilas kör összpontja ennyi (pl. 179 nem). */
export const isPossibleVisitScore = (score: number): boolean => Number.isInteger(score) && reachable[3]!.has(score)

const minDartsCache = new Map<string, number | null>()

/**
 * Legkevesebb hány nyíl kell a kiszálláshoz ebből a maradékból (1–3), vagy `null`, ha 3 nyíllal nem lehet.
 * A záró nyíl a szabálynak megfelelő; az előtte lévők bármik.
 */
export function minCheckoutDarts(remaining: number, out: OutMode): number | null {
  const key = `${out}:${remaining}`
  const cached = minDartsCache.get(key)
  if (cached !== undefined) return cached
  let result: number | null = null
  if (remaining > 0) {
    outer: for (let darts = 1; darts <= 3; darts++) {
      for (const f of finishers(out)) {
        if (reachable[darts - 1]!.has(remaining - dartPoints(f))) {
          result = darts
          break outer
        }
      }
    }
  }
  minDartsCache.set(key, result)
  return result
}

/** Kiszállható-e a maradék legfeljebb 3 nyíllal. */
export const canCheckout = (remaining: number, out: OutMode): boolean => minCheckoutDarts(remaining, out) !== null