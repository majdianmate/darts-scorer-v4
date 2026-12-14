// features/auth/services/session.service.ts
import { supabase } from '#/lib/supabase'
import { AuthError, mapAuthError } from '../lib/errors'

/** Gyors: a helyi session-t adja (nincs hálózati hívás). Guardokhoz és UI-hoz. */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw mapAuthError(error)
  return data.session // Session | null
}

/**
 * Lassabb, de biztos: a Supabase szerver ellenőrzi a tokent.
 * Érzékeny műveletek előtt használd (pl. jelszócsere, fiók törlés).
 */
export async function getAuthUser() {
  const { data, error } = await supabase.auth.getUser()
  if (error) {
    if (error.name === 'AuthSessionMissingError') return null // nincs belépve
    throw mapAuthError(error)
  }
  return data.user
}

/** Service függvényekben: a belépett user id-ja, vagy UNAUTHENTICATED hiba. */
export async function requireUserId(): Promise<string> {
  const session = await getSession()
  if (!session) throw new AuthError('UNAUTHENTICATED', 'You need to sign in.')
  return session.user.id
}