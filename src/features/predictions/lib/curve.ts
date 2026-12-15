/**
 * Görbék a 0–1 tartományon (valószínűségek): a tartományt GRID_N egyenlő sávra osztjuk, és minden sáv közepén tároljuk a sűrűséget.
 * Egy görbe integrálja (sűrűség × sávszélesség összege) mindig 1, így a görbék egymással összeadhatók és átlagolhatók.
 */
export const GRID_N = 200
export const DX = 1 / GRID_N
/** A sávok közepe: 0.0025, 0.0075, ... 0.9975. */
export const GRID_X: readonly number[] = Array.from({ length: GRID_N }, (_, i) => (i + 0.5) / GRID_N)

export type Curve = readonly number[]

/** Úgy skálázza az értékeket, hogy az integrál 1 legyen (csupa nulla: egyenletes eloszlás). */
export function normalize(values: readonly number[]): Curve {
  let sum = 0
  for (const v of values) sum += v
  if (!(sum > 0)) return values.map(() => 1)
  return values.map((v) => v / (sum * DX))
}

/**
 * A Beta(alpha, beta) eloszlás sűrűsége. Egy játékos nyerési aránya `w` győzelem és `l` vereség után Beta(1 + w, 1 + l):
 * az "1 +" az egyenletes kiinduló feltevés (előzetesen bármi lehet), a görbe annál szűkebb, minél több meccs van mögötte.
 */
export function betaCurve(alpha: number, beta: number): Curve {
  const logs = GRID_X.map((x) => (alpha - 1) * Math.log(x) + (beta - 1) * Math.log(1 - x))
  const top = Math.max(...logs)
  return normalize(logs.map((l) => Math.exp(l - top)))
}

/** Súlyozott átlag (keverék): a görbék súlyokkal összeadva; az eredmény integrálja szintén 1. Súly nélkül (összeg 0): null. */
export function mixture(parts: readonly { curve: Curve; weight: number }[]): Curve | null {
  const total = parts.reduce((a, p) => a + p.weight, 0)
  if (!(total > 0)) return null
  const out = new Array<number>(GRID_N).fill(0)
  for (const p of parts) {
    for (let i = 0; i < GRID_N; i++) out[i] = (out[i] ?? 0) + ((p.curve[i] ?? 0) * p.weight) / total
  }
  return out
}

/** Az x érték, ameddig a görbe alatti terület eléri a `p` részt (0–1). */
export function quantile(curve: Curve, p: number): number {
  let acc = 0
  for (let i = 0; i < GRID_N; i++) {
    acc += (curve[i] ?? 0) * DX
    if (acc >= p) return GRID_X[i] ?? 1
  }
  return 1
}

export interface CurveStats {
  mean: number
  median: number
  /** A 90%-os tartomány alsó és felső széle (5% és 95%). */
  low: number
  high: number
  /** A görbe csúcsa. */
  mode: number
}

export function curveStats(curve: Curve): CurveStats {
  let mean = 0
  let mode = 0
  let best = -1
  for (let i = 0; i < GRID_N; i++) {
    const f = curve[i] ?? 0
    const x = GRID_X[i] ?? 0
    mean += x * f * DX
    if (f > best) {
      best = f
      mode = x
    }
  }
  return { mean, median: quantile(curve, 0.5), low: quantile(curve, 0.05), high: quantile(curve, 0.95), mode }
}
