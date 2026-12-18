import { useApiMutation } from '#/lib/api'
import { useSession } from '#/hooks/use-session'
import { uploadAvatar } from '../avatar.api'
import { ProfileError } from '../errors/profile-error'
import { profileKeys } from '../lib/profile'

/** Új profilkép feltöltése. Siker után a profil újratöltődik, így a menü, a kártya és a beállítások is frissülnek. */
export function useUploadAvatar() {
  const userId = useSession().session?.user.id
  return useApiMutation({
    fn: async (file: File) => {
      if (!userId) throw new ProfileError('UNAUTHENTICATED')
      await uploadAvatar(userId, file)
    },
    error: ProfileError,
    invalidate: [profileKeys.of(userId)],
  })
}