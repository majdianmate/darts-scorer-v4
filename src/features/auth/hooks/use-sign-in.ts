// features/auth/hooks/use-sign-in.ts
import { useMutation } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { withAuthError } from '../lib/with-auth-error'
import type { SignInValues } from '../../../lib/auth.schemas'
import { signIn } from '../services/sign-in-credentials.service'

export const useSignIn = () =>
  useMutation<Awaited<ReturnType<typeof signIn>>, AuthError, SignInValues>({
    mutationFn: withAuthError(signIn),
  })