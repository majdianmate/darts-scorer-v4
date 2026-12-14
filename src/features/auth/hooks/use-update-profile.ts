// features/auth/hooks/use-update-profile.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { authKeys } from '../../../lib/auth-query-keys'
import { withAuthError } from '../lib/with-auth-error'
import type { ProfileValues } from '../../../lib/auth.schemas'
import { updateProfile } from '../../../server/profile.service'
import type { UserType } from '../../../lib/auth.types'

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation<UserType, AuthError, ProfileValues>({
    mutationFn: withAuthError(updateProfile),
    // Az új profil rögtön bekerül a cache-be: a navbar, menü stb. azonnal frissül
    onSuccess: (profile) => queryClient.setQueryData(authKeys.profile(profile.id), profile),
  })
}