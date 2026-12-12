import { useCurrentUser } from '#/features/auth/hooks/use-current-user'

/** A bejelentkezett játékos megjelenített neve (display name, ennek hiányában a név) az előnézetekhez. */
export function useDisplayName(): string {
  const { profile } = useCurrentUser()
  return profile?.displayName || profile?.name || 'You'
}
