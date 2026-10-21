// features/auth/hooks/use-update-profile.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AuthError } from '../errors'
import { authKeys } from '../lib/query-keys'
import { withAuthError } from '../lib/with-auth-error'
import type { ProfileValues } from '../schemas/auth.schemas'
import { updateProfile } from '../services/profile.service'
import type { UserType } from '../types/auth.types'

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation<UserType, AuthError, ProfileValues>({
    mutationFn: withAuthError(updateProfile),
    // Az új profil rögtön bekerül a cache-be: a navbar, menü stb. azonnal frissül
    onSuccess: (profile) => queryClient.setQueryData(authKeys.profile(profile.id), profile),
  })
}