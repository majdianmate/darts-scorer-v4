// features/auth/hooks/use-resend-verification.ts
import { useMutation } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { withAuthError } from '../lib/with-auth-error'
import { resendVerificationEmail } from '../services/verification.service'

export const useResendVerification = () =>
  useMutation<void, AuthError, string>({
    mutationFn: withAuthError(resendVerificationEmail),
  })