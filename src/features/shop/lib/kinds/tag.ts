import { defineKind } from './define-kind'

/** A címke megjelenési módja (a CSS-t lásd: components/kinds/tag.css). A címkék (`items/tag/`) ezek közül választanak. A címke szövege poénos, NEM teljesítmény-jellegű (azok később achievementek lesznek). */
export const TAG_VARIANTS = ['plain', 'outline', 'gradient', 'shimmer', 'neon', 'stamp', 'ribbon', 'rainbow', 'glitch', 'crimson', 'crystal'] as const
export type TagVariant = (typeof TAG_VARIANTS)[number]

/** A címke ikonjai (lucide, lásd lib/glyphs.ts). */
export const GLYPH_KEYS = ['bullseye', 'flame', 'crown', 'star', 'bolt', 'trophy', 'heart', 'beer', 'skull', 'ghost', 'coffee', 'pizza', 'rocket', 'clover', 'gem', 'snowflake', 'sun', 'moon', 'cat', 'dice', 'music', 'swords', 'shield'] as const
export type GlyphKey = (typeof GLYPH_KEYS)[number]

export const tag = defineKind({
  type: 'tag',
  label: 'Name tags',
  singular: 'Tag',
  check: (r) => {
    if (!TAG_VARIANTS.includes(r.art.variant as TagVariant)) return `ismeretlen címke-változat: ${String(r.art.variant)}`
    if (r.art.glyph && !GLYPH_KEYS.includes(r.art.glyph)) return `ismeretlen ikon: ${r.art.glyph}`
  },
})