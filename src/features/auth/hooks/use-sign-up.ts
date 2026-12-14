import { useMutation } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { withAuthError } from '../lib/with-auth-error'
import type { SignUpAccountValues } from '../../../lib/auth.schemas'
import { signUp, type SignUpResult } from '../services/sign-up.service'
export const useSignUp = () => useMutation<SignUpResult, AuthError, SignUpAccountValues>({ mutationFn: withAuthError(signUp) })
