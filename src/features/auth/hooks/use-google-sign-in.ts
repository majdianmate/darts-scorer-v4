// features/auth/hooks/use-google-sign-in.ts
import { useMutation } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { withAuthError } from '../lib/with-auth-error'
import { signInWithGoogle } from '../services/google.service'

export const useGoogleSignIn = () =>
  useMutation<void, AuthError, string | undefined>({
    mutationFn: withAuthError(signInWithGoogle),
  })