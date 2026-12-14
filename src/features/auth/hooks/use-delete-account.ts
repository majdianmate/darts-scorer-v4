// features/auth/hooks/use-delete-account.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import type { AuthError } from '../../../lib/errors'
import { withAuthError } from '../lib/with-auth-error'
import { deleteAccount } from '../services/delete-account.service'

export function useDeleteAccount() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation<void, AuthError, void>({
    mutationFn: withAuthError(deleteAccount),
    onSuccess: async () => {
      queryClient.clear()
      toast.success('Your account has been deleted')
      await navigate({ to: '/sign-up' })
    },
  })
}