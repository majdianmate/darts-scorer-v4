// features/auth/hooks/use-remove-avatar.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { authKeys } from '../../../lib/auth-query-keys'
import { withAuthError } from '../lib/with-auth-error'
import { removeAvatar } from '../services/avatar.service'
import type { UserType } from '../../../lib/auth.types'

export function useRemoveAvatar() {
  const queryClient = useQueryClient()
  return useMutation<UserType, AuthError, void>({
    mutationFn: withAuthError(removeAvatar),
    onSuccess: (profile) => queryClient.setQueryData(authKeys.profile(profile.id), profile),
  })
}