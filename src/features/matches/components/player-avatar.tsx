import { cn } from '#/lib/utils'
import { avatarTone, initials } from '#/features/clubs/lib/colors'

interface Props { name: string; image: string | null; size?: number; guest?: boolean; className?: string }

/** A játékos profilképe; ha nincs, a névből számolt színes monogram. */
export function PlayerAvatar({ name, image, size = 36, guest = false, className }: Props) {
  return (
    <span
      title={name}
      className={cn('grid shrink-0 place-items-center overflow-hidden rounded-md border-2 border-[var(--mt-ink)] font-black text-[#1F2937]', guest && 'border-dashed', className)}
      style={{ width: size, height: size, fontSize: Math.max(9, size * 0.32), background: image ? undefined : avatarTone(name) }}
    >
      {image ? <img src={image} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-full object-cover" /> : initials(name)}
    </span>
  )
}