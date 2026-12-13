import { getItem } from './catalog'
import type { ScoreVariant } from './kinds/score-fx'

/** A részecskék fajtái (a CSS-ben: components/score-display/score-display.css). */
export type Particle = 'confetti' | 'dust' | 'snow' | 'embers' | 'sparks' | 'lines' | 'rings' | 'rays'

export interface VariantCfg {
  /** Meddig látszik (ms). */
  ms: number
  /** A háttér sötétítése (0–1). */
  dim: number
  particles?: Particle
  /** A részecskék száma: 'score' = annyi, ahány pontot dobtak (legfeljebb MAX_PARTICLES), vagy fix szám. */
  count?: 'score' | number
  /** Fehér felvillanás a kezdetén (villám). */
  flash?: boolean
}

export const MAX_PARTICLES = 80

/** A változatok beállításai. Új változat: egy sor ide + egy `case` a CSS-ben (`.sd-num[data-v='...']`). */
export const VARIANT_CFG: Record<ScoreVariant, VariantCfg> = {
  confetti: { ms: 1700, dim: 0.4, particles: 'confetti', count: 'score' },
  pulse: { ms: 1800, dim: 0.45, particles: 'rings', count: 4 },
  chalk: { ms: 1800, dim: 0.5, particles: 'dust', count: 36 },
  pixel: { ms: 1600, dim: 0.5, particles: 'sparks', count: 24 },
  neon: { ms: 2000, dim: 0.72 },
  slam: { ms: 1500, dim: 0.45, particles: 'lines', count: 14 },
  flip: { ms: 1900, dim: 0.55 },
  ember: { ms: 2000, dim: 0.55, particles: 'embers', count: 44 },
  glitch: { ms: 1700, dim: 0.6 },
  frost: { ms: 2000, dim: 0.5, particles: 'snow', count: 50 },
  solar: { ms: 2100, dim: 0.55, particles: 'rays', count: 1 },
  lightning: { ms: 1700, dim: 0.6, particles: 'sparks', count: 20, flash: true },
  crimson: { ms: 2300, dim: 0.68, particles: 'embers', count: 56, flash: true },
}

export interface ResolvedDisplay {
  variant: ScoreVariant
  color: string
  accent: string
}

/** Az alapértelmezett kijelzés (nincs felvett tétel): arany szám konfettivel. */
export const DEFAULT_DISPLAY: ResolvedDisplay = { variant: 'confetti', color: '#FFC857', accent: '#FFFFFF' }

/** A felvett `scoreFx` tételből a kijelzés; ismeretlen vagy hiányzó tételnél az alapértelmezett. */
export function resolveDisplay(itemId: string | null | undefined): ResolvedDisplay {
  const item = itemId ? getItem(itemId) : undefined
  if (!item || item.type !== 'scoreFx') return DEFAULT_DISPLAY
  return { variant: (item.art.variant as ScoreVariant) ?? 'confetti', color: item.art.color, accent: item.art.accent ?? item.art.color }
}