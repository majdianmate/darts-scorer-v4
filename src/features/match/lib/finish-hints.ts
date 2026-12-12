import { canCheckOutInVisit, canFinishWithDart } from './stats/finish'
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

/** Kijöhet-e `total` pontból kiszálló `n` nyíllal úgy, hogy ebből `a` ment a kiszállóra? (double out) */
function fits(total: number, n: number, a: number, out: OutMode) {
  if (a < 1 || a > n || total < 1 || total > 180) return false
  const rest = restSums(n, a)
  return finishers(out).some((f) => f <= total && rest.has(total - f))
}

/** Hány nyílból (1–3) lehetséges a kiszálló. */
export const possibleDarts = (total: number, out: OutMode) => [1, 2, 3].filter((n) => range(1, n).some((a) => fits(total, n, a, out)))

/** Double outnál: `n` nyíl esetén hány nyíl mehetett a kiszállóra (duplára). */
export const possibleDoubles = (total: number, n: number, out: OutMode) => range(1, n).filter((a) => fits(total, n, a, out))

/**
 * Hibaüzenet, ha a megadott adatok nem lehetségesek (null = rendben). A szerver is ezt használja.
 * Csak double outnál ellenőrzi a duplára dobott nyilak számát; straight és master outnál csak a nyilak számát
 * (master outnál a lábat dupla is zárhatja, ezért a tripla-nyilak száma 0 is lehet).
 */
export function checkoutIssue(total: number, n: number, a: number, out: OutMode): string | null {
  if (!possibleDarts(total, out).includes(n)) return `${total} can't be checked out with ${n} dart${n === 1 ? '' : 's'}.`
  if (out !== 'DOUBLE') return null
  if (!possibleDoubles(total, n, out).includes(a)) return `With ${n} dart${n === 1 ? '' : 's'}, ${a} at the finish isn't possible for ${total}.`
  return null
}

/** Olyan maradék, amire a célzott nyíl (double outnál dupla, master outnál tripla) a lábat befejezné. */
const canAim = (rem: number, out: OutMode) => (out === 'MASTER' ? rem > 0 && rem <= 60 && rem % 3 === 0 : canFinishWithDart(rem, out))

/**
 * Egy NEM kiszálló körnél legfeljebb hány nyilat dobhatott a játékos a kiszálló nyílra célozva
 * (double outnál duplára, master outnál triplára). Csak az a nyíl jöhet szóba, amit olyan maradékra dobtak, amit az adott
 * nyíl be tudott volna fejezni: a 3 nyíl minden lehetséges kimenetelét végignézi, amely a megadott pontot adja.
 * 0 = nem lehetett (vagy a pont ilyen maradékból nem dobható), ilyenkor nincs mit kérdezni.
 */
export function maxDoubleDarts(remaining: number, score: number, out: OutMode): number {
  if (out === 'STRAIGHT') return 0
  const target = remaining - score
  const minLeft = 2 // double / master outnál 1 nem maradhat, 0 pedig kiszálló kör
  if (target < minLeft) return 0

  const memo = new Map<string, number>()
  const go = (rem: number, k: number): number => {
    if (k === 0) return rem === target ? 0 : -Infinity
    const key = `${rem}-${k}`
    const hit = memo.get(key)
    if (hit !== undefined) return hit
    const here = canAim(rem, out) ? 1 : 0
    let best = -Infinity
    for (const v of ANY) {
      const next = rem - v
      if (next < target || next < minLeft) continue
      const r = go(next, k - 1)
      if (r > -Infinity) best = Math.max(best, r + here)
    }
    memo.set(key, best)
    return best
  }
  const res = go(remaining, 3)
  return res === -Infinity ? 0 : res
}

/**
 * Nem kiszálló körnél legfeljebb hány nyilat jelölhet a játékos a kiszálló nyílra (duplára / master outnál triplára).
 * Ha a maradékból ki lehetett szállni a körben, 0–3 szabadon választható: a játékos tudja, mire célzott
 * (pl. két mellé dobott kiszálló után egy 13-as nyíl), a pontszámból ezt nem lehet megbízhatóan kiszámolni.
 * Straight outnál, vagy ha nem lehetett kiszállni, 0 (nincs mit kérdezni).
 */
export function maxFinishDarts(remaining: number, _score: number, out: OutMode): number {
  if (out === 'STRAIGHT' || !canCheckOutInVisit(remaining, out)) return 0
  return 3
}