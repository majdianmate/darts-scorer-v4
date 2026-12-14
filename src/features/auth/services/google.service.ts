// features/auth/services/google.service.ts
import { supabase } from '#/lib/supabase'
import { mapAuthError } from '../../../lib/errors'
import { safeRedirect } from '../utils/safe-redirect'

/**
 * Belépés ÉS regisztráció is ez.
 * Átirányít a Google-höz, onnan a Supabase-hez, onnan vissza a redirectTo útvonalra.
 * A Promise a böngésző elnavigálása előtt oldódik fel, ezért nincs "siker" visszatérési érték.
 */
export async function signInWithGoogle(redirectTo?: string) {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}${safeRedirect(redirectTo)}`,
      queryParams: { prompt: 'select_account' }, // mindig fiókválasztó
    },
  })
  if (error) throw mapAuthError(error)
}