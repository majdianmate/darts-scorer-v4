import { cn } from '#/lib/utils'
import { avatarTone, initials } from '#/features/clubs/lib/colors'
import { AvatarFrame } from '#/features/shop/components/avatar-frame'
import { useEquippedFrame } from '#/features/shop/hooks/use-cosmetics'

export interface PlayerAvatarProps {
  name: string
  image?: string | null
  /** A regisztrált játékos azonosítója: ebből jön a felvett keret. Vendégnél nincs. */
  userId?: string | null
  /** Pixelben (a keret és a monogram is ehhez igazodik), vagy 'fill': kitölti a szülő szélességét (négyzetes). */
  size?: number | 'fill'
  shape?: 'square' | 'circle'
  /** Vendég: szaggatott szegély, keret nincs. */
  guest?: boolean
  /** Keret nélkül (pl. ahol a keret zavarna). */
  plain?: boolean
  /** A szegély színe a match-oldalak tintája (`--mt-ink`), különben a `foreground`. */
  ink?: boolean
  /** Szegélyvastagság px-ben; alapból 3 (44 px felett) vagy 2. */
  border?: number
  /** A monogram saját háttere/színe (alapból a névből számolt pasztell). Pl. 'bg-warning text-primary-foreground'. */
  fallbackClassName?: string
  className?: string
}

/**
 * A játékos profilképe az egész appban: kép vagy monogram, négyzet vagy kör, tetszőleges méret,
 * és ha a játékosnak van felvett kerete, azt rajzolja körbe. Új helyen is csak ezt használd.
 */
export function PlayerAvatar({ name, image, userId, size = 36, shape = 'square', guest = false, plain = false, ink = false, border, fallbackClassName, className }: PlayerAvatarProps) {
  const frame = useEquippedFrame(plain || guest ? null : userId)
  const circle = shape === 'circle'
  const fill = size === 'fill'
  const px = fill ? 120 : size
  const content = image ? (
    <img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-full object-cover" />
  ) : (
    <span
      className={cn('grid size-full place-items-center font-black text-[#1F2937]', fill && 'text-4xl', fallbackClassName)}
      style={{ fontSize: fill ? undefined : Math.max(9, px * 0.34), background: fallbackClassName ? undefined : avatarTone(name) }}
    >
      {initials(name)}
    </span>
  )

  if (frame) {
    return (
      <span title={name} className={cn('inline-block shrink-0', circle && 'rounded-full', className)} style={fill ? { width: '100%' } : { width: px, height: px }}>
        <AvatarFrame frame={frame} size={size} shape={shape}>{content}</AvatarFrame>
      </span>
    )
  }
  const w = border ?? (fill || px >= 44 ? 3 : 2)
  return (
    <span
      title={name}
      className={cn(
        'inline-block shrink-0 overflow-hidden border-solid',
        ink ? 'border-[var(--mt-ink)]' : 'border-foreground',
        circle ? 'rounded-full' : 'rounded-md',
        guest && 'border-dashed',
        className,
      )}
      style={fill ? { width: '100%', aspectRatio: '1', borderWidth: w } : { width: px, height: px, borderWidth: w }}
    >
      {content}
    </span>
  )
}
