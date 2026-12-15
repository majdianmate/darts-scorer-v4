import { CHECKABLE } from './params'
import type { PlayerParams } from './params'
import type { Rand } from './rng'
import { MAX_LEG_VISITS } from './leg'
import type { SoloLeg } from './leg'

/** Egy csapat legének körei: a csapat tagjai sorban váltják egymást, minden kör mellett ott a dobó sorszáma. */
export interface TeamLeg extends SoloLeg {
  /** A kör dobója (a csapaton belüli sorszám). */
  who: Uint8Array
}

export const newTeamLeg = (): TeamLeg => ({
  visits: 0,
  scores: new Int16Array(MAX_LEG_VISITS + 1),
  darts: new Uint8Array(MAX_LEG_VISITS + 1),
  chance: new Uint8Array(MAX_LEG_VISITS + 1),
  who: new Uint8Array(MAX_LEG_VISITS + 1),
  finishValue: 0,
  capped: false,
})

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
 * Egy csapat legének szimulációja (double out): mint az egyéni leg, de a körök dobója a csapat tagjai között váltakozik
 * (`offset`: ki dob először; a legek között a kezdő játékos forog). Mindenki a saját paramétereiből dob.
 */
export function teamLeg(ps: readonly PlayerParams[], offset: number, start: number, rand: Rand, out: TeamLeg): void {
  let remaining = start
  let n = 0
  out.capped = false
  const size = ps.length
  for (;;) {
    const w = (offset + n) % size
    const p = ps[w]
    out.who[n] = w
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
      out.who[n] = (offset + n) % size
      out.chance[n] = 0
      out.scores[n] = remaining
      out.darts[n] = 3
      out.finishValue = Math.min(170, Math.max(2, remaining))
      out.visits = n + 1
      return
    }
  }
}
