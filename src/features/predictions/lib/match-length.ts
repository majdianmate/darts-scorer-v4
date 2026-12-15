import { GRID_N, GRID_X, normalize } from './curve'
import type { Curve } from './curve'

/** Binomiális együttható (kis számokra, a leg-számok legfeljebb 21 körül vannak). */
export function choose(n: number, k: number): number {
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return r
}

/**
 * Annak az esélye, hogy aki egy legen `p` eséllyel nyer, megnyeri a "first to n" meccset (n leg kell).
 * Ez annyi, mint 2n − 1 legből legalább n győzelem (a meccs eldől, mielőtt a 2n − 1 elfogyna).
 */
export function firstToWinProbability(p: number, n: number): number {
  const trials = 2 * n - 1
  let sum = 0
  for (let j = n; j <= trials; j++) sum += choose(trials, j) * p ** j * (1 - p) ** (trials - j)
  return sum
}

/** A fenti függvény meredeksége (deriváltja): p^(n−1) (1−p)^(n−1) / B(n, n). */
function slope(p: number, n: number): number {
  return n * choose(2 * n - 1, n) * (p * (1 - p)) ** (n - 1)
}

/** A leg-esély, amelyhez a meccs-esély `y` tartozik (a függvény szigorúan nő, ezért felezéssel kereshető). */
function inverse(y: number, n: number): number {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (firstToWinProbability(mid, n) < y) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/**
 * A leg-esély görbéjéből a meccs-esély görbéje egy "first to n" meccsre.
 * A görbe pontjait a meccshossz függvényén (S alakú, az 50%-ot helyben hagyja) kifelé tolja, a sűrűséget pedig a meredekséggel osztja,
 * így a görbe alatti terület nem változik. n = 1 esetén a meccs egyetlen leg, a görbe változatlan.
 */
export function toMatchCurve(legCurve: Curve, n: number): Curve {
  if (n <= 1) return legCurve
  const out = GRID_X.map((y) => {
    const x = inverse(y, n)
    const pos = Math.min(GRID_N - 1, Math.max(0, x * GRID_N - 0.5))
    const lo = Math.floor(pos)
    const hi = Math.min(GRID_N - 1, lo + 1)
    const h = (legCurve[lo] ?? 0) * (1 - (pos - lo)) + (legCurve[hi] ?? 0) * (pos - lo)
    return h / Math.max(slope(x, n), 1e-12)
  })
  return normalize(out)
}

/**
 * A `toMatchCurve` fordítottja: egy "first to n" meccs nyerési esélyének görbéjéből (pl. a Win oldal keverékéből) a leg-nyerési esély görbéje.
 * A szimuláció ebből indul, ezért a meccsgyőzelem esélye pontosan a Win oldaléval egyezik.
 */
export function toLegCurve(matchCurve: Curve, n: number): Curve {
  if (n <= 1) return matchCurve
  const out = GRID_X.map((x) => {
    const y = firstToWinProbability(x, n)
    const pos = Math.min(GRID_N - 1, Math.max(0, y * GRID_N - 0.5))
    const lo = Math.floor(pos)
    const hi = Math.min(GRID_N - 1, lo + 1)
    const h = (matchCurve[lo] ?? 0) * (1 - (pos - lo)) + (matchCurve[hi] ?? 0) * (pos - lo)
    return h * slope(x, n)
  })
  return normalize(out)
}
