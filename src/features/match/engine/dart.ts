/** Egy nyíl: `value` 0 = mellé, 1–20 = szektor, 25 = bull (S = 25, D = 50, tripla nincs). */
export type Mult = 'S' | 'D' | 'T'

export interface Dart {
  value: number
  mult: Mult
}

export const MULT_VALUE: Record<Mult, number> = { S: 1, D: 2, T: 3 }

export const dartPoints = (d: Dart): number => d.value * MULT_VALUE[d.mult]

/** Létezik-e ilyen nyíl a táblán. */
export function isValidDart(d: Dart): boolean {
  if (!Number.isInteger(d.value)) return false
  if (d.value === 0) return d.mult === 'S'
  if (d.value === 25) return d.mult !== 'T'
  return d.value >= 1 && d.value <= 20
}

/** A tábla összes nyila (a mellé is): a kiszálló-táblázat ebből épül. */
export const ALL_DARTS: readonly Dart[] = [
  { value: 0, mult: 'S' },
  ...Array.from({ length: 20 }, (_, i) => i + 1).flatMap((value) => (['S', 'D', 'T'] as const).map((mult) => ({ value, mult }))),
  { value: 25, mult: 'S' },
  { value: 25, mult: 'D' },
]