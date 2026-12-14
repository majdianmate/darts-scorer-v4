// features/auth/hooks/use-set-user-admin.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { adminKeys } from '../../../lib/auth-query-keys'
import { withAuthError } from '../lib/with-auth-error'
import { setUserAdmin } from '../services/admin.service'

export function useSetUserAdmin() {
  const queryClient = useQueryClient()
  return useMutation<void, AuthError, { userId: string; isAdmin: boolean }>({
    mutationFn: withAuthError(setUserAdmin),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.users }),
  })
}