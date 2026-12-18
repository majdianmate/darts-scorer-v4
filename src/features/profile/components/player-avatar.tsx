import { useState } from 'react'
import { cn } from '#/lib/utils'
import { avatarTone, initials } from '../lib/avatar-tone'

export interface PlayerAvatarProps {
  name: string
  image?: string | null
  /** Pixelben (a monogram is ehhez igazodik), vagy 'fill': kitölti a szülő szélességét (négyzetes). */
  size?: number | 'fill'
  shape?: 'square' | 'circle'
  /** Vendég: szaggatott szegély. */
  guest?: boolean
  /** A szegély színe a match-oldalak tintája (`--mt-ink`), különben a `foreground`. */
  ink?: boolean
  /** Szegélyvastagság px-ben; alapból 3 (44 px felett) vagy 2. */
  border?: number
  /** A monogram saját háttere/színe (alapból a névből számolt pasztell). */
  fallbackClassName?: string
  className?: string
}

/**
 * A játékos profilképe az egész appban: kép vagy monogram, négyzet vagy kör, tetszőleges méret.
 * Ha a kép nem tölt be (külső URL, törölt fájl), a monogramra vált, nem törött képikont mutat. Új helyen is csak ezt használd.
 */
export function PlayerAvatar({ name, image, size = 36, shape = 'square', guest = false, ink = false, border, fallbackClassName, className }: PlayerAvatarProps) {
  // Megjegyezzük, melyik URL romlott el: ha a felhasználó új képet választ, az újra próbálkozik.
  const [failed, setFailed] = useState<string | null>(null)
  const fill = size === 'fill'
  const px = fill ? 120 : size
  const showImage = Boolean(image) && failed !== image
  const width = border ?? (fill || px >= 44 ? 3 : 2)

  return (
    <span
      title={name}
      className={cn(
        'inline-block shrink-0 overflow-hidden border-solid',
        ink ? 'border-[var(--mt-ink)]' : 'border-foreground',
        shape === 'circle' ? 'rounded-full' : 'rounded-md',
        guest && 'border-dashed',
        className,
      )}
      style={fill ? { width: '100%', aspectRatio: '1', borderWidth: width } : { width: px, height: px, borderWidth: width }}
    >
      {showImage ? (
        <img
          src={image ?? undefined}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(image ?? null)}
          className="size-full object-cover"
        />
      ) : (
        <span
          className={cn('grid size-full place-items-center font-black text-[#1F2937]', fill && 'text-4xl', fallbackClassName)}
          style={{ fontSize: fill ? undefined : Math.max(9, px * 0.34), background: fallbackClassName ? undefined : avatarTone(name) }}
        >
          {initials(name)}
        </span>
      )}
    </span>
  )
}