import type { OutMode } from './visit-input'

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
const uniq = (xs: number[]) => Array.from(new Set(xs))

/** Egy nyíl lehetséges értékei (0 = mellé). */
const SINGLES = [...range(1, 20), 25]
const DOUBLES = [...range(1, 20).map((n) => n * 2), 50]
const TREBLES = range(1, 20).map((n) => n * 3)
/** A kiszállóra dobott, de nem záró nyíl értékei: mellé, szimpla vagy dupla (pl. D16 helyett S16). */
const ATTEMPT = uniq([0, ...SINGLES, ...DOUBLES])
const ANY = uniq([0, ...SINGLES, ...DOUBLES, ...TREBLES])

const finishers = (out: OutMode) => (out === 'DOUBLE' ? DOUBLES : out === 'MASTER' ? uniq([...DOUBLES, ...TREBLES]) : ANY.filter((v) => v > 0))

/** A megadott értékhalmazokból egy-egy elem összegeinek halmaza. */
function sums(parts: number[][]): Set<number> {
  let acc = new Set<number>([0])
  for (const part of parts) {
    const next = new Set<number>()
    for (const a of acc) for (const v of part) next.add(a + v)
    acc = next
  }
  return acc
}

const restCache = new Map<string, Set<number>>()
/** A záró nyíl előtti `n − 1` nyíl összegei: `a − 1` a kiszállóra dobott (szimpla/dupla/mellé), a többi bármi. */
function restSums(n: number, a: number) {
  const key = `${n}-${a}`
  let s = restCache.get(key)
  if (!s) {
    s = sums([...Array.from({ length: a - 1 }, () => ATTEMPT), ...Array.from({ length: n - a }, () => ANY)])
    restCache.set(key, s)
  }
  return s
}

/** Kijöhet-e `total` pontból kiszálló `n` nyíllal úgy, hogy ebből `a` ment a kiszállóra? */
function fits(total: number, n: number, a: number, out: OutMode) {
  if (a < 1 || a > n || total < 1 || total > 180) return false
  const rest = restSums(n, a)
  return finishers(out).some((f) => f <= total && rest.has(total - f))
}

/** Hány nyílból (1–3) lehetséges a kiszálló. */
export const possibleDarts = (total: number, out: OutMode) => [1, 2, 3].filter((n) => range(1, n).some((a) => fits(total, n, a, out)))

/** `n` nyíl esetén hány nyíl mehetett a kiszállóra. */
export const possibleDoubles = (total: number, n: number, out: OutMode) => range(1, n).filter((a) => fits(total, n, a, out))

/** Hibaüzenet, ha a megadott adatok nem lehetségesek (null = rendben). A szerver is ezt használja. */
export function checkoutIssue(total: number, n: number, a: number, out: OutMode): string | null {
  if (!possibleDarts(total, out).includes(n)) return `${total} can't be checked out with ${n} dart${n === 1 ? '' : 's'}.`
  if (!possibleDoubles(total, n, out).includes(a)) return `With ${n} dart${n === 1 ? '' : 's'}, ${a} at the finish isn't possible for ${total}.`
  return null
}