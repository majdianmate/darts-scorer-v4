import { PlayerAvatar as Avatar, type PlayerAvatarProps } from '#/features/shop/components/player-avatar'

/** A match-oldalak avatarja: a közös `PlayerAvatar` a match-oldalak tintaszínével (a használat helyén a `userId` adja a keretet). */
export function PlayerAvatar(props: PlayerAvatarProps) {
  return <Avatar ink {...props} />
}
