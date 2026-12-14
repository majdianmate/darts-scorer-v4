// features/auth/services/sign-in.service.ts
import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../../../lib/errors'
import type { SignInValues } from '../../../lib/auth.schemas'

export async function signIn({ email, password }: SignInValues) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  // Hibák: invalid_credentials -> INVALID_CREDENTIALS
  //        email_not_confirmed -> NOT_VERIFIED (az email kell a Resend gombhoz)
  if (error) throw mapAuthError(error, { email })

  return data // { user, session }
}