// features/auth/services/password.service.ts
import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../../../lib/errors'
import { AUTH_PATHS, authUrl } from '../lib/auth-urls'
import type { ForgotPasswordValues, NewPasswordValues } from '../../../lib/auth.schemas'
import { requireUserId } from '../../../server/session.service'

/** Nem árulja el, hogy létezik-e a fiók: a Supabase mindig sikert ad vissza. */
export async function requestPasswordReset({ email }: ForgotPasswordValues) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: authUrl(AUTH_PATHS.resetPassword),
  })
  if (error) throw mapAuthError(error)
}

/** Jelszó-visszaállításnál és a beállításokban is ez cseréli a jelszót. */
export async function updatePassword({ password }: NewPasswordValues) {
  await requireUserId()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw mapAuthError(error)
}