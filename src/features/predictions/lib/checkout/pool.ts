import type { FinishCount } from './types'

/** Egy maradék pontos számai: hányszor indult róla köre, és hányszor szállt ki belőle. */
export function exact(byValue: readonly FinishCount[], target: number): { attempts: number; hits: number } {
  const c = byValue.find((v) => v.x === target)
  return { attempts: c?.attempts ?? 0, hits: c?.hits ?? 0 }
}

/** Az összes kiszállható maradék összege (a játékos általános kiszálló-rátája körönként). */
export function totals(byValue: readonly FinishCount[]): { attempts: number; hits: number } {
  return byValue.reduce((a, c) => ({ attempts: a.attempts + c.attempts, hits: a.hits + c.hits }), { attempts: 0, hits: 0 })
}
