// features/auth/hooks/use-upload-avatar.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { authKeys } from '../../../lib/auth-query-keys'
import { withAuthError } from '../lib/with-auth-error'
import { uploadAvatar } from '../services/avatar.service'
import type { UserType } from '../../../lib/auth.types'

export function useUploadAvatar() {
  const queryClient = useQueryClient()
  return useMutation<UserType, AuthError, File>({
    mutationFn: withAuthError(uploadAvatar),
    // Az új profil rögtön a cache-be kerül: navbar, menü, beállítások azonnal frissülnek
    onSuccess: (profile) => queryClient.setQueryData(authKeys.profile(profile.id), profile),
  })
}