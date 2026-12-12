import { onColor } from '#/features/clubs/lib/colors'
import { GLYPHS } from '../lib/glyphs'
import type { ShopItem, TagVariant } from '../lib/types'
import '../item-visuals.css'

/**
 * A név alatti címke. A megjelenést az item `art.variant` adja (plain, outline, gradient, shimmer) és az opcionális ikon.
 * A játékos neve alatt minden helyen ezt használjuk.
 */
export function UserTag({ item, className }: { item: ShopItem; className?: string }) {
  const { color, accent, label, glyph } = item.art
  const variant = (item.art.variant as TagVariant | undefined) ?? 'plain'
  const Glyph = glyph ? GLYPHS[glyph] : null
  const style =
    variant === 'outline'
      ? { background: 'transparent', color, borderColor: color }
      : variant === 'gradient' || variant === 'shimmer'
        ? { background: `linear-gradient(90deg, ${color}, ${accent ?? color})`, color: onColor(color) }
        : { background: color, color: onColor(color) }
  return (
    <span className={`ut ${variant === 'shimmer' ? 'ut-shine' : ''} ${className ?? ''}`} style={style}>
      {Glyph && <Glyph className="size-3 shrink-0" strokeWidth={3} aria-hidden />}
      {label ?? item.name}
    </span>
  )
}