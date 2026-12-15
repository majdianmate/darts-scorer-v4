import { GRID_N, GRID_X, normalize } from '../curve'
import type { Curve } from '../curve'

/**
 * Két bizonytalan nyerési arányból (fa: A, fb: B görbéje) az A esélyének görbéje erősségarányként (Bradley–Terry):
 *   q = oddsA / (oddsA + oddsB),  oddsX = p / (1 − p)
 * A két görbe minden párosítását végigvesszük; a súlyt a q-hoz legközelebbi két sáv közt lineárisan osztjuk szét,
 * így nincs "lépcső" és nincs üres sáv a pontos egyezéseknél (pl. q = 0,5).
 */
export function strengthCurve(fa: Curve, fb: Curve): Curve {
  const bins = new Array<number>(GRID_N).fill(0)
  for (let i = 0; i < GRID_N; i++) {
    const pa = GRID_X[i] ?? 0.5
    for (let j = 0; j < GRID_N; j++) {
      const pb = GRID_X[j] ?? 0.5
      const num = pa * (1 - pb)
      const q = num / (num + pb * (1 - pa))
      const pos = q * GRID_N - 0.5
      const lo = Math.floor(pos)
      const frac = pos - lo
      const w = (fa[i] ?? 0) * (fb[j] ?? 0)
      const l = Math.min(GRID_N - 1, Math.max(0, lo))
      const h = Math.min(GRID_N - 1, Math.max(0, lo + 1))
      bins[l] = (bins[l] ?? 0) + w * (1 - frac)
      bins[h] = (bins[h] ?? 0) + w * frac
    }
  }
  return normalize(bins)
}
