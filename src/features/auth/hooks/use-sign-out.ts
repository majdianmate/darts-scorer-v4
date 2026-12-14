import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import type { AuthError } from '../../../lib/errors'
import { withAuthError } from '../lib/with-auth-error'
import { applyPalette } from '#/features/shop/lib/themes'
import { signOut } from '../services/sign-out.service'
export function useSignOut() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation<void, AuthError, 'local' | 'global' | 'others' | undefined>({
    mutationFn: withAuthError((scope) => signOut(scope)),
    onSuccess: async () => { queryClient.clear(); applyPalette(null); await navigate({ to: '/sign-in' }) },
  })
}
