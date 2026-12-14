// features/auth/hooks/use-update-password.ts
import { useMutation } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { withAuthError } from '../lib/with-auth-error'
import type { NewPasswordValues } from '../../../lib/auth.schemas'
import { updatePassword } from '../services/password.service'

export const useUpdatePassword = () =>
  useMutation<void, AuthError, NewPasswordValues>({
    mutationFn: withAuthError(updatePassword),
  })