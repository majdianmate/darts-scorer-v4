import type { PassDef, XpRules } from './types'

/** A meccs végi XP alapszabályai: ezt kapja minden pass, ha a saját fájlja nem ad meg `xp`-t. */
export const DEFAULT_XP: XpRules = {
  placement: { 2: [100, 40], 3: [100, 60, 30], 4: [100, 70, 50, 30] },
  checkout: { divisor: 4, cap: 40 },
  average: { factor: 0.5, cap: 50, minDarts: 9 },
  daily: 50,
}

/** Amit egy pass fájlja megad: az `xp`, a `milestones` és az `order` elhagyható (alapértelmezett lesz). */
export type PassInput = Omit<PassDef, 'xp' | 'milestones' | 'order'> & Partial<Pick<PassDef, 'xp' | 'milestones' | 'order'>>

/**
 * Egy pass definíciója a `passes/<id>.ts` fájlban: `export default definePass({ id: '...', ... })`.
 * Alapértelmezések: a meccs végi XP-szabályok (`DEFAULT_XP`), a mérföldkövek minden 5. szinten, a sorrend a lista végén.
 */
export function definePass(def: PassInput): PassDef {
  return {
    ...def,
    xp: def.xp ?? DEFAULT_XP,
    milestones: def.milestones ?? Array.from({ length: Math.floor(def.maxLevel / 5) }, (_, i) => (i + 1) * 5),
    order: def.order ?? 100,
  }
}