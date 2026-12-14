import { supabase } from '#/lib/supabase'
import { AuthError, mapAuthError } from '../../../lib/errors'
import { AUTH_PATHS, authUrl } from '../lib/auth-urls'
import type { SignUpAccountValues } from '../../../lib/auth.schemas'
export interface SignUpResult { email: string; needsEmailConfirmation: boolean }
/**
 * Regisztráció csak email + jelszóval. A név és a felhasználónév nincs megadva:
 * a DB trigger (handle_new_user) generálja őket az emailből, és az onboarding végén
 * a felhasználó a saját választására cseréli.
 */
export async function signUp(values: SignUpAccountValues): Promise<SignUpResult> {
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: { emailRedirectTo: authUrl(AUTH_PATHS.verifyEmail) },
  })
  if (error) throw mapAuthError(error)
  if (data.user && data.user.identities?.length === 0)
    throw new AuthError('EMAIL_TAKEN', 'An account with this email already exists.', { field: 'email' })
  return { email: values.email, needsEmailConfirmation: !data.session }
}
