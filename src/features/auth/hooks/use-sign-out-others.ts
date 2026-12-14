import { useMutation } from '@tanstack/react-query'
import type { AuthError } from '../../../lib/errors'
import { withAuthError } from '../lib/with-auth-error'
import { signOut } from '../services/sign-out.service'

/** Minden MÁS eszközről kijelentkeztet, ezen az eszközön bent marad. */
export const useSignOutOthers = () =>
  useMutation<void, AuthError, void>({ mutationFn: withAuthError(() => signOut('others')) })
