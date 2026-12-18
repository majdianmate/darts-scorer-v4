import { AppError } from '#/lib/errors/app-error'

/** A két dolog, amit a belépés-ellenőrzés a külvilágtól kér (a tesztben hamisakat adunk be). */
export interface AuthDeps {
  /** A tokenhez tartozó felhasználó azonosítója, vagy null, ha a token érvénytelen. */
  userIdFromToken(token: string): Promise<string | null>
  /** A felhasználó profilja; null, ha nincs ilyen. */
  findProfile(userId: string): Promise<{ isOnboarded: boolean } | null>
}

/** Ki hívja a szerver-függvényt. */
export interface Caller {
  userId: string
  isOnboarded: boolean
}

/** Az `Authorization: Bearer <token>` fejlécből a token. */
export const bearerToken = (header: string | null | undefined): string | undefined =>
  header?.replace(/^Bearer\s+/i, '') || undefined

/**
 * Eldönti, ki hívja a szerver-függvényt (belépett-e). Hibát dob (UNAUTHENTICATED), ha nincs token,
 * érvénytelen, vagy nincs hozzá profil. Az onboardingot NEM vizsgálja: azt a `requireOnboarded` teszi.
 */
export async function authenticate(header: string | null | undefined, deps: AuthDeps): Promise<Caller> {
  const token = bearerToken(header)
  if (!token) throw new AppError('UNAUTHENTICATED')

  const userId = await deps.userIdFromToken(token)
  if (!userId) throw new AppError('UNAUTHENTICATED')

  const profile = await deps.findProfile(userId)
  if (!profile) throw new AppError('UNAUTHENTICATED')

  return { userId, isOnboarded: profile.isOnboarded }
}

/** Csak az onboardingot befejezett felhasználónak: egyébként FORBIDDEN. Visszaadja az azonosítót. */
export function requireOnboarded(caller: Caller): string {
  if (!caller.isOnboarded) throw new AppError('FORBIDDEN')
  return caller.userId
}