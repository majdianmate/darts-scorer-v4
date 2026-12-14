import { UserTag } from '#/features/shop/components/user-tag'
import { useEquippedTag } from '#/features/shop/hooks/use-cosmetics'

/** A játékos felvett címkéje, az avatar / a név alá. Ha nincs címkéje (vagy vendég), nem rajzol semmit. */
export function PlayerTag({ userId, className }: { userId?: string | null; className?: string }) {
  const tag = useEquippedTag(userId)
  return tag ? <UserTag item={tag} className={className} /> : null
}
