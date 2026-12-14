import { AppError } from '#/lib/errors/app-error'

/** A két dolog, amit a belépés-ellenőrzés a külvilágtól kér (a tesztben hamisakat adunk be). */
export interface AuthDeps {
  /** A tokenhez tartozó felhasználó azonosítója, vagy null, ha a token érvénytelen. */
  userIdFromToken(token: string): Promise<string | null>
  /** A felhasználó profilja; null, ha nincs ilyen. */
  findProfile(userId: string): Promise<{ isOnboarded: boolean } | null>
}

/** Az `Authorization: Bearer <token>` fejlécből a token. */
export const bearerToken = (header: string | null | undefined): string | undefined =>
  header?.replace(/^Bearer\s+/i, '') || undefined

/**
 * Eldönti, ki hívja a szerver-függvényt. Visszaadja a felhasználó azonosítóját, vagy hibát dob:
 *  - UNAUTHENTICATED: nincs token, érvénytelen, vagy nincs hozzá profil
 *  - FORBIDDEN: be van lépve, de az onboardingot még nem fejezte be
 */
export async function authenticate(header: string | null | undefined, deps: AuthDeps): Promise<string> {
  const token = bearerToken(header)
  if (!token) throw new AppError('UNAUTHENTICATED')

  const userId = await deps.userIdFromToken(token)
  if (!userId) throw new AppError('UNAUTHENTICATED')

  const profile = await deps.findProfile(userId)
  if (!profile) throw new AppError('UNAUTHENTICATED')
  if (!profile.isOnboarded) throw new AppError('FORBIDDEN')

  return userId
}