import { initials } from '#/features/clubs/lib/colors'
import { AvatarFrame } from '#/features/shop/components/avatar-frame'
import { ItemPreview } from '#/features/shop/components/item-art'
import { UserTag } from '#/features/shop/components/user-tag'
import { getItem } from '#/features/shop/lib/catalog'
import type { Equipped } from '#/features/shop/lib/types'
import { cn } from '#/lib/utils'
import '#/features/shop/shop.css'

export interface UserCardProps {
  name: string
  image: string | null
  /** Amit a kártyán viselni kell (a saját felszerelés, vagy felpróbálásnál módosított). */
  equipped: Equipped
  className?: string
}

/**
 * A játékos kártyája: keret az avatar körül, név, címke és a flight. Minden játékosnak ez lesz a saját kártyája (profil, meccs, barátok),
 * ezért önálló komponens: csak adatot kap, semmit nem tölt be. A saját adatait a `useMyCard` adja.
 * A shop előnézete (`PlayerPreview`) is ezt rajzolja.
 */
export function UserCard({ name, image, equipped, className }: UserCardProps) {
  const frame = equipped.frame ? getItem(equipped.frame) : undefined
  const tag = equipped.tag ? getItem(equipped.tag) : undefined
  const flight = equipped.flight ? getItem(equipped.flight) : undefined
  return (
    <div key={JSON.stringify(equipped)} className={cn('mt-box mt-dots shop-pop flex flex-col items-center gap-3 bg-card p-6 text-foreground', className)}>
      <AvatarFrame frame={frame} size={96}>
        {image ? <img src={image} alt="" referrerPolicy="no-referrer" /> : <span className="font-black text-white/25" style={{ fontSize: 30 }}>{initials(name)}</span>}
      </AvatarFrame>
      <p className="cl-display text-2xl uppercase" style={{ lineHeight: 1 }}>{name}</p>
      {tag && <UserTag item={tag} />}
      {flight && <ItemPreview item={flight} />}
    </div>
  )
}