import type { CSSProperties, ReactNode } from 'react'
import { Crown } from 'lucide-react'
import type { FrameVariant, ShopItem } from '../lib/types'
import '../item-visuals.css'

interface Props {
  /** A felvett keret (nincs = sima sötét keret). */
  frame?: ShopItem
  /** Pixel, vagy 'fill': kitölti a szülő szélességét (négyzetes). */
  size?: number | 'fill'
  /** Alak: négyzet (lekerekített sarkú) vagy kör. */
  shape?: 'square' | 'circle'
  /** Az avatar (kép vagy monogram); a keret kitölti és körbeveszi. */
  children: ReactNode
  className?: string
}

/**
 * Az avatar kerete. A megjelenést az item `art.variant` adja (solid, double, dashed, checker, gradient, spin, glow, crown);
 * új változat = egy `case` a CSS-ben (`item-visuals.css`). A játékos avatarját minden helyen ezzel vesszük körbe.
 * A `crown` (Legendary) kereten a korona és a csillagok is animálnak (a kis méreteknél a korona és a csillagok elmaradnak).
 */
export function AvatarFrame({ frame, size = 48, shape = 'square', children, className }: Props) {
  const fill = size === 'fill'
  const px = fill ? 0 : size
  const b = fill ? 6 : Math.max(3, Math.round(px / 14))
  const variant = (frame?.art.variant as FrameVariant | undefined) ?? 'solid'
  const c = frame?.art.color ?? '#0B1220'
  const style = { width: fill ? '100%' : px, height: fill ? 'auto' : px, aspectRatio: fill ? '1' : undefined, '--c': c, '--a': frame?.art.accent ?? c, '--b': `${b}px`, '--r': `${!fill && px < 40 ? 6 : 8}px` } as CSSProperties
  const crown = variant === 'crown' && (fill || px >= 28)
  return (
    <span className={`af ${className ?? ''}`} data-v={variant} data-shape={shape} style={style}>
      <span className="af-ring" aria-hidden />
      <span className="af-inner">{children}</span>
      {crown && <Crown aria-hidden className="af-crown" style={fill ? { width: '45%', height: 'auto', aspectRatio: '1' } : { width: px * 0.5, height: px * 0.5 }} strokeWidth={2.5} fill="currentColor" />}
      {crown && (
        <>
          <span aria-hidden className="af-spark s1" />
          <span aria-hidden className="af-spark s2" />
          <span aria-hidden className="af-spark s3" />
        </>
      )}
    </span>
  )
}