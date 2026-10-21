// features/auth/hooks/use-sign-out.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import type { AuthError } from '../errors'
import { withAuthError } from '../lib/with-auth-error'
import { signOut } from '../services/sign-out.service'

export function useSignOut() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation<void, AuthError, 'local' | 'global' | undefined>({
    mutationFn: withAuthError((scope) => signOut(scope)),
    onSuccess: async () => {
      queryClient.clear() // nincs maradék user adat a cache-ben
      await navigate({ to: '/sign-in' })
    },
  })
}