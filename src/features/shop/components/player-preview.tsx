import type { Equipped } from '../lib/types'
import { UserCard } from '#/features/user-card/components/user-card'

/** A saját megjelenés élő előnézete a shopban: a játékos kártyája (`UserCard`). */
export function PlayerPreview({ name, image, equipped }: { name: string; image: string | null; equipped: Equipped }) {
  return <UserCard name={name} image={image} equipped={equipped} />
}