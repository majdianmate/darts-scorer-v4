import type { Visit } from './visit-input'

export interface VisitPayload {
  score: number
  darts?: { value: number; mult: 'S' | 'D' | 'T'; aimValue: number | null; aimMult: 'S' | 'D' | 'T' | null }[]
  dartsThrown?: number
  checkoutAttempts?: number
}

/**
 * A pontbeviteli felület köréből a szervernek küldött bemenet. A nyilak a kiszállás után elmaradnak
 * (a motor a kiszálló nyíl utáni dobást hibának veszi), a mellé mindig egyes (S0).
 */
export function toVisitPayload(v: Visit, remaining: number): VisitPayload {
  const payload: VisitPayload = { score: v.score }
  if (v.darts) {
    let left = remaining
    const darts: NonNullable<VisitPayload['darts']> = []
    for (const d of v.darts) {
      darts.push({ ...d, mult: d.value === 0 ? 'S' : d.mult })
      left -= d.value * ({ S: 1, D: 2, T: 3 }[d.mult])
      if (left <= 0) break
    }
    payload.darts = darts
  }
  if (v.finish?.dartsThrown !== undefined) payload.dartsThrown = v.finish.dartsThrown
  if (v.finish) payload.checkoutAttempts = v.finish.doubleAttempts
  return payload
}