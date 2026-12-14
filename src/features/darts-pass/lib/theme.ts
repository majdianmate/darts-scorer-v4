import type { CSSProperties } from 'react'
import type { PassDef, PassTheme } from './types'

/** A téma CSS változókként (az oldal gyökerére és a felugró ablakokra kerül; a `darts-pass.css` és a komponensek ezeket használják). */
export function themeVars(theme: PassTheme): CSSProperties {
  const [m1, m2, m3] = theme.milestone
  return {
    '--dp-accent': theme.accent,
    '--dp-accent-deep': theme.accentDeep,
    '--dp-accent-soft': theme.accentSoft,
    '--dp-on-accent': theme.onAccent,
    '--dp-premium': theme.premium,
    '--dp-milestone': `linear-gradient(135deg, ${m1}, ${m2} 55%, ${m3})`,
    '--dp-hot': m3,
    '--dp-bg': theme.backdrop.base,
    '--dp-glow': theme.backdrop.glow,
  } as CSSProperties
}

/** Nagy jutalmú szint? (a regiszter `milestones` listája) */
export const isMilestone = (def: Pick<PassDef, 'milestones'>, level: number): boolean => def.milestones.includes(level)

/**
 * Hol tart a játékos a szintek közti sávon, egy oszlopra lebontva: a baloldali és a jobboldali fél kitöltöttsége (0–1).
 * A szint csomópontja az oszlop közepén van; a következő szintig tartó haladás az aktuális oszlop jobb felén és a következő bal felén fut át.
 */
export function railFill(level: number, current: number, progress: number, maxed: boolean): { left: number; right: number } {
  if (level < current || (maxed && level <= current)) return { left: 1, right: 1 }
  const f = Math.max(0, Math.min(1, progress))
  if (level === current) return { left: 1, right: Math.min(f, 0.5) * 2 }
  if (level === current + 1) return { left: current === 0 ? f : Math.max(f - 0.5, 0) * 2, right: 0 }
  return { left: 0, right: 0 }
}