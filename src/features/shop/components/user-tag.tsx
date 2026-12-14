import type { CSSProperties } from 'react'
import { onColor } from '#/features/clubs/lib/colors'
import { GLYPHS } from '../lib/glyphs'
import type { ShopItem, TagVariant } from '../lib/types'
import './kinds/tag.css'

const RAINBOW = 'linear-gradient(90deg, #f43f5e, #f59e0b, #84cc16, #22d3ee, #8b5cf6, #f43f5e)'

/** A variánsok extra CSS-osztályai (az animációk és az alak: kinds/tag.css). */
const CLASS: Partial<Record<TagVariant, string>> = {
  shimmer: 'ut-shine',
  rainbow: 'ut-shine',
  stamp: 'ut-stamp',
  ribbon: 'ut-ribbon',
  neon: 'ut-neon',
  glitch: 'ut-glitch',
  crimson: 'ut-shine ut-crimson',
  crystal: 'ut-shine ut-crystal',
}

function styleOf(variant: TagVariant, color: string, accent: string | undefined): CSSProperties {
  switch (variant) {
    case 'outline':
      return { background: 'transparent', color, borderColor: color }
    case 'stamp':
      return { color, borderColor: color }
    case 'neon':
      return { background: '#0B1220', color, borderColor: color, boxShadow: `0 0 8px ${color}` }
    case 'glitch':
      return { background: '#0B1220', color, borderColor: accent ?? color, textShadow: `2px 0 ${accent ?? color}, -2px 0 ${color}66` }
    case 'crimson':
      return { background: `linear-gradient(90deg, ${accent ?? color}, ${color}, #FB923C, ${color}, ${accent ?? color})`, backgroundSize: '200% 100%', color: '#FFF1F2', borderColor: '#0B1220', boxShadow: `0 0 10px ${color}` }
    case 'crystal':
      return { background: `linear-gradient(90deg, ${accent ?? color}, ${color}, #FFFFFF, ${color}, ${accent ?? color})`, backgroundSize: '200% 100%', color: '#0B2A4A', borderColor: '#0B1220', boxShadow: `0 0 10px ${color}` }
    case 'rainbow':
      return { background: RAINBOW, color: '#0B1220' }
    case 'gradient':
    case 'shimmer':
      return { background: `linear-gradient(90deg, ${color}, ${accent ?? color})`, color: onColor(color) }
    default:
      return { background: color, color: onColor(color) }
  }
}

/**
 * A név alatti címke. A megjelenést az item `art.variant` adja (plain, outline, gradient, shimmer, neon, stamp, ribbon, rainbow, glitch)
 * és az opcionális ikon. A játékos neve alatt minden helyen ezt használjuk.
 */
export function UserTag({ item, className }: { item: ShopItem; className?: string }) {
  const { color, accent, label, glyph } = item.art
  const variant = (item.art.variant as TagVariant | undefined) ?? 'plain'
  const Glyph = glyph ? GLYPHS[glyph] : null
  return (
    <span className={`ut ${CLASS[variant] ?? ''} ${className ?? ''}`} style={styleOf(variant, color, accent)}>
      {Glyph && <Glyph className="size-3 shrink-0" strokeWidth={3} aria-hidden />}
      {label ?? item.name}
    </span>
  )
}