import type { Session } from '@supabase/supabase-js'
import { supabase } from '#/lib/supabase'
import { safeRedirect } from '#/lib/safe-redirect'
import { AuthError, fromSupabase } from './auth/errors/auth-error';
import type { ForgotPasswordInput, NewPasswordInput, SignInInput } from './auth/lib/schemas';


/**
 * AZ ÖSSZES BELÉPÉSI HÍVÁS EGY HELYEN. A Supabase-t közvetlenül a böngészőből hívjuk,
 * és minden hiba AuthError-rá alakul (a fordítás a `fromSupabase`-ben van, itt nem ismétlődik).
 *
 * A Supabase a hibát nem dobja, hanem `{ error }`-ként adja vissza; a `ok` ezt dobássá alakítja.
 */
function ok<R extends { data: unknown; error: unknown }>(result: R): Extract<R, { error: null }>['data'] {
  if (result.error) throw fromSupabase(result.error)
  return result.data as Extract<R, { error: null }>['data']
}

const url = (path: string) => `${window.location.origin}${path}`

/** Az oldalak útvonalai, amelyekre az e-mailben lévő linkek visszahoznak. Az útvonalaknak szerepelniük kell a Supabase Redirect URLs listájában. */
export const AUTH_PATHS = { home: '/', verifyEmail: '/verify-email', resetPassword: '/reset-password' } as const

/** A helyi session (nincs hálózati hívás). Null, ha nincs belépve. */
export async function getSession(): Promise<Session | null> {
  return ok(await supabase.auth.getSession()).session
}

export async function signIn({ email, password }: SignInInput) {
  return ok(await supabase.auth.signInWithPassword({ email, password }))
}

export async function signOut() {
  ok({ data: null, error: (await supabase.auth.signOut()).error })
}

export interface SignUpResult {
  email: string
  /** true: a felhasználó e-mailt kap, és meg kell erősítenie. false: a megerősítés ki van kapcsolva, már be van lépve. */
  needsEmailConfirmation: boolean
}

/**
 * Regisztráció csak e-mail + jelszóval. A nevet és a felhasználónevet az adatbázis generálja az e-mailből,
 * és az onboarding végén a felhasználó a saját választására cseréli.
 */
export async function signUp({ email, password }: { email: string; password: string }): Promise<SignUpResult> {
  const { user, session } = ok(
    await supabase.auth.signUp({ email, password, options: { emailRedirectTo: url(AUTH_PATHS.verifyEmail) } }),
  )

  // Létező e-mail: biztonsági okból a Supabase NEM dob hibát, hanem "hamis" felhasználót ad üres identities-szel.
  if (user && user.identities?.length === 0) {
    throw new AuthError('EMAIL_TAKEN', AuthError.messages.EMAIL_TAKEN, { field: 'email' })
  }

  return { email, needsEmailConfirmation: !session }
}

export async function resendVerification(email: string) {
  ok({
    data: null,
    error: (await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo: url(AUTH_PATHS.verifyEmail) } }))
      .error,
  })
}

/** Nem árulja el, hogy létezik-e a fiók: a Supabase mindig sikert ad. */
export async function requestPasswordReset({ email }: ForgotPasswordInput) {
  ok({
    data: null,
    error: (await supabase.auth.resetPasswordForEmail(email, { redirectTo: url(AUTH_PATHS.resetPassword) })).error,
  })
}

/** Jelszó-visszaállításnál és (később) a beállításokban is ez cseréli a jelszót. */
export async function updatePassword({ password }: NewPasswordInput) {
  ok(await supabase.auth.updateUser({ password }))
}

/** Belépés és regisztráció is ez. A böngésző a Google-höz navigál, ezért nincs "siker" visszatérési érték. */
export async function signInWithGoogle(redirectTo?: string) {
  ok(
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: url(safeRedirect(redirectTo)),
        queryParams: { prompt: 'select_account' }, // mindig fiókválasztó
      },
    }),
  )
}