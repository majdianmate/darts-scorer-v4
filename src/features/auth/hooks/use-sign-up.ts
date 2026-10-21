// features/auth/hooks/use-sign-up.ts
import { useMutation } from '@tanstack/react-query'
import type { AuthError } from '../errors'
import { withAuthError } from '../lib/with-auth-error.ts'
import type { SignUpValues } from '../schemas/auth.schemas'
import { signUp, type SignUpResult } from '../services/sign-up-credentials.service'

export const useSignUp = () =>
  useMutation<SignUpResult, AuthError, SignUpValues>({
    mutationFn: withAuthError(signUp),
  })