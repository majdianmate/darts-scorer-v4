import { getItem } from '../lib/catalog'
import type { Equipped } from '../lib/types'
import { initials } from '#/features/clubs/lib/colors'
import { AvatarFrame } from './avatar-frame'
import { ItemPreview } from './item-art'
import { UserTag } from './user-tag'

/** A saját megjelenés élő előnézete: keret az avatar körül, név, címke és a flight. */
export function PlayerPreview({ name, image, equipped }: { name: string; image: string | null; equipped: Equipped }) {
  const frame = equipped.frame ? getItem(equipped.frame) : undefined
  const tag = equipped.tag ? getItem(equipped.tag) : undefined
  const flight = equipped.flight ? getItem(equipped.flight) : undefined
  return (
    <div key={JSON.stringify(equipped)} className="mt-box mt-dots shop-pop flex flex-col items-center gap-3 bg-card p-6 text-foreground">
      <AvatarFrame frame={frame} size={96}>
        {image ? (
          <img src={image} alt="" referrerPolicy="no-referrer" />
        ) : (
          <span className="font-black text-white/25" style={{ fontSize: 30 }}>{initials(name)}</span>
        )}
      </AvatarFrame>
      <p className="cl-display text-2xl uppercase" style={{ lineHeight: 1 }}>{name}</p>
      {tag && <UserTag item={tag} />}
      {flight && <ItemPreview item={flight} />}
    </div>
  )
}
