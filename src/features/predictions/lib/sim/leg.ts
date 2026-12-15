import { CHECKABLE } from './params'
import type { PlayerParams } from './params'
import type { Rand } from './rng'

/** Egy leg legfeljebb ennyi kört tarthat; e fölött a játékos "szerencsét kap" és kiszáll (a szimuláció ne akadjon el). */
export const MAX_LEG_VISITS = 200

/** Egy játékos legének (egyedül, ellenfél nélkül) körei. A tömböket a szimuláció újra felhasználja. */
export interface SoloLeg {
  visits: number
  scores: Int16Array
  darts: Uint8Array
  /** 1, ha a kör kiszállható maradékról indult (a checkout % "lehetősége"). */
  chance: Uint8Array
  /** A záró kör maradéka (a kiszálló értéke). */
  finishValue: number
  /** Igaz, ha a leget a hosszkorlát miatt fejeztük be. */
  capped: boolean
}

export const newSoloLeg = (): SoloLeg => ({
  visits: 0,
  scores: new Int16Array(MAX_LEG_VISITS + 1),
  darts: new Uint8Array(MAX_LEG_VISITS + 1),
  chance: new Uint8Array(MAX_LEG_VISITS + 1),
  finishValue: 0,
  capped: false,
})

/** A kumulált eloszlásból a `u`-hoz tartozó érték (az első, aminek a kumulált értéke nagyobb). */
function pick(cum: Float64Array, u: number): number {
  let lo = 0
  let hi = cum.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if ((cum[mid] ?? 1) > u) hi = mid
    else lo = mid + 1
  }
  return lo
}

/**
 * Egy játékos legét szimulálja körről körre, az ellenfelétől függetlenül, a kiinduló pontszámról a kiszállásig (double out).
 *  - Kiszállható maradékról a kör `pFinish[maradék]` eséllyel kiszáll (a kör pontja a maradék, 1–3 nyíllal).
 *  - Különben pontot dob a pontszám-eloszlásából; ha ez túl sok lenne (a maradék 0 vagy 1 lenne, vagy negatív), bust: 0 pont, 3 nyíl.
 */
export function soloLeg(p: PlayerParams, start: number, rand: Rand, out: SoloLeg): void {
  let remaining = start
  let n = 0
  out.capped = false
  for (;;) {
    const checkable = remaining <= 170 && CHECKABLE[remaining] === 1
    out.chance[n] = checkable ? 1 : 0
    if (checkable && rand() < (p.pFinish[remaining] ?? 0)) {
      const u = rand()
      out.scores[n] = remaining
      out.darts[n] = u < p.dartsCum1 ? 1 : u < p.dartsCum2 ? 2 : 3
      out.finishValue = remaining
      out.visits = n + 1
      return
    }
    const s = pick(p.cum, rand())
    if (remaining - s < 2) {
      out.scores[n] = 0
    } else {
      out.scores[n] = s
      remaining -= s
    }
    out.darts[n] = 3
    n += 1
    if (n >= MAX_LEG_VISITS) {
      out.capped = true
      out.chance[n] = 0
      out.scores[n] = remaining
      out.darts[n] = 3
      out.finishValue = Math.min(170, Math.max(2, remaining))
      out.visits = n + 1
      return
    }
  }
}
