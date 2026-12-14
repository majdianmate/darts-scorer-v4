// features/auth/services/verification.service.ts
import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../../../lib/errors'

export async function resendVerificationEmail(email: string) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: `${window.location.origin}/` },
  })
  if (error) throw mapAuthError(error)
}