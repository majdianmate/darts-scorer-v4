/** Egy véletlenszám-forrás: minden hívás egy [0, 1) közötti számot ad. */
export type Rand = () => number

/** Szöveg (pl. meccs azonosító) → 32 bites mag. Ugyanaz a szöveg mindig ugyanazt a magot adja. */
export function hashSeed(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Gyors, jó eloszlású, magból újraindítható generátor (mulberry32). Ugyanaz a mag mindig ugyanazt a sorozatot adja. */
export function makeRand(seed: number): Rand {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Standard normál eloszlású szám (Box–Muller). */
function normal(rand: Rand): number {
  const u = Math.max(rand(), 1e-12)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand())
}

/** Gamma(shape, 1) eloszlású szám (Marsaglia–Tsang); 1 alatti alaknál a szokásos átalakítással. */
export function gamma(rand: Rand, shape: number): number {
  if (shape < 1) return gamma(rand, shape + 1) * Math.max(rand(), 1e-12) ** (1 / shape)
  const d = shape - 1 / 3
  const c = 1 / Math.sqrt(9 * d)
  for (;;) {
    let x: number
    let v: number
    do {
      x = normal(rand)
      v = 1 + c * x
    } while (v <= 0)
    v = v * v * v
    const u = rand()
    if (u < 1 - 0.0331 * x ** 4 || Math.log(Math.max(u, 1e-300)) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v
  }
}

/** Beta(alpha, beta) eloszlású szám két gammából. */
export function betaSample(rand: Rand, alpha: number, beta: number): number {
  const x = gamma(rand, alpha)
  const y = gamma(rand, beta)
  return x + y > 0 ? x / (x + y) : 0.5
}
