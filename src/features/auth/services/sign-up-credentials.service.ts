// features/auth/services/sign-up.service.ts
import { supabase } from '#/lib/supabase'
import { AuthError, mapAuthError } from '../../../lib/errors/index'
import type { SignUpValues } from '../../../lib/auth.schemas'

export interface SignUpResult {
  email: string
  /** true: a user e-mailt kapott, és meg kell erősítenie. false: a megerősítés ki van kapcsolva, már be van lépve. */
  needsEmailConfirmation: boolean
}

// Ide jön vissza a user az e-mail linkre kattintás után.
// A verifikációs oldal elkészültekor csak ezt az egy sort kell átírni.
// (Az útvonalnak szerepelnie kell a Supabase -> URL Configuration -> Redirect URLs között.)
const EMAIL_CONFIRMATION_PATH = '/'

export async function signUp(values: SignUpValues): Promise<SignUpResult> {
  // 1) Foglalt username? Barátságos hibaüzenet miatt előre megkérdezzük.
  //    (Az igazi védelem a DB unique constraint, ez csak a szebb hiba miatt van.)
  const { data: available, error: availabilityError } = await supabase.rpc('username_available', {
    u: values.username,
  })
  if (availabilityError) throw mapAuthError(availabilityError)
  if (!available) {
    throw new AuthError('USERNAME_TAKEN', 'This username is already taken.', { field: 'username' })
  }

  // 2) Auth user + profil egy hívásban.
  //    A `data` a metaadatba kerül, abból olvassa ki a trigger a profil mezőit.
  //    A confirmPassword nem megy el sehova, a jelszót csak a Supabase látja (hash-elve tárolja).
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: {
      emailRedirectTo: `${window.location.origin}${EMAIL_CONFIRMATION_PATH}`,
      data: {
        name: values.name,
        display_name: values.displayName,
        username: values.username,
      },
    },
  })
  if (error) throw mapAuthError(error)

  // 3) Létező e-mail: biztonsági okból a Supabase NEM dob hibát, hanem
  //    "hamis" usert ad vissza üres identities listával. Ezt mi hibává alakítjuk.
  if (data.user && data.user.identities?.length === 0) {
    throw new AuthError('EMAIL_TAKEN', 'An account with this email already exists.', { field: 'email' })
  }

  // Ha nincs session, a megerősítés be van kapcsolva, és a user levelet kapott.
  return { email: values.email, needsEmailConfirmation: !data.session }
}