import { useApiQuery } from '#/lib/api'
import { useSession } from '#/hooks/use-session'
import { ProfileError } from '../errors/profile-error'
import { profileKeys } from '../lib/profile'
import { getMyProfile } from '../profile.service'

/**
 * A BELÉPETT FELHASZNÁLÓ: a belépés (session) és a profilja (public.users sor) együtt.
 * `isLoading`: amíg a belépés vagy a profil még töltődik. Belépés nélkül a profil `null`.
 */
export function useCurrentUser() {
  const { status, session } = useSession()
  const userId = session?.user.id
  const query = useApiQuery({
    key: profileKeys.of(userId),
    fn: () => getMyProfile(),
    error: ProfileError,
    enabled: Boolean(userId),
    staleTime: 60_000,
  })

  return {
    session,
    profile: query.data ?? null,
    isAuthenticated: status === 'signedIn',
    isAdmin: query.data?.isAdmin ?? false,
    isLoading: status === 'loading' || (Boolean(userId) && query.isPending),
    error: query.error,
  }
}