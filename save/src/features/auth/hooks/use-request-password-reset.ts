// features/auth/hooks/use-request-password-reset.ts
import { useMutation } from '@tanstack/react-query'
import type { AuthError } from '../errors'
import { withAuthError } from '../lib/with-auth-error'
import type { ForgotPasswordValues } from '../schemas/auth.schemas'
import { requestPasswordReset } from '../services/password.service'

export const useRequestPasswordReset = () =>
  useMutation<void, AuthError, ForgotPasswordValues>({
    mutationFn: withAuthError(requestPasswordReset),
  })