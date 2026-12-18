import { useApiMutation } from '#/lib/api'
import { useSession } from '#/hooks/use-session'
import { removeAvatar } from '../avatar.api'
import { ProfileError } from '../errors/profile-error'
import { profileKeys } from '../lib/profile'

/** A profilkép törlése (a UI ezután a monogramot mutatja). */
export function useRemoveAvatar() {
  const userId = useSession().session?.user.id
  return useApiMutation({
    fn: async () => {
      if (!userId) throw new ProfileError('UNAUTHENTICATED')
      await removeAvatar(userId)
    },
    error: ProfileError,
    invalidate: [profileKeys.of(userId)],
  })
}