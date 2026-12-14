import { getItem } from './catalog'
import type { ScoreCfg, ScoreFxSpec } from './item-fx'

export type { Particle, ScoreCfg } from './item-fx'

export const MAX_PARTICLES = 80

/** Az alapértelmezett kijelzés beállításai (nincs felvett tétel): arany szám konfettivel. A többi kijelzés a saját tétel-fájljában (`items/score-fx/`) hordozza a sajátját. */
const DEFAULT_CFG: ScoreCfg = { ms: 1700, dim: 0.4, particles: 'confetti', count: 'score' }

export interface ResolvedDisplay {
  variant: string
  color: string
  accent: string
  cfg: ScoreCfg
  /** A kijelzés saját CSS-e (az alapértelmezettnek nincs: az a közös CSS-ben van). */
  css: string
}

/** Az alapértelmezett kijelzés (nincs felvett tétel): arany szám konfettivel. */
export const DEFAULT_DISPLAY: ResolvedDisplay = { variant: 'confetti', color: '#FFC857', accent: '#FFFFFF', cfg: DEFAULT_CFG, css: '' }

/** A felvett `scoreFx` tételből a kijelzés; ismeretlen vagy hiányzó tételnél az alapértelmezett. */
export function resolveDisplay(itemId: string | null | undefined): ResolvedDisplay {
  const item = itemId ? getItem(itemId) : undefined
  if (!item || item.type !== 'scoreFx') return DEFAULT_DISPLAY
  const fx = item.fx as ScoreFxSpec | undefined
  if (!fx) return DEFAULT_DISPLAY
  return { variant: item.art.variant ?? 'confetti', color: item.art.color, accent: item.art.accent ?? item.art.color, cfg: fx.cfg, css: fx.css }
}
