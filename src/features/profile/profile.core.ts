import { ProfileError } from './errors/profile-error'
import type { Profile } from './lib/profile'
import { isOwnAvatarPath } from './lib/avatar-file'
import type { OnboardingInput } from './lib/schemas'

/**
 * A PROFIL ÜZLETI LOGIKÁJA, adatbázis nélkül: a tényleges adatbázis-hívásokat a `ProfileStore` adja
 * (lásd `profile.store.ts`), így itt minden szabály hálózat és adatbázis nélkül tesztelhető.
 */
export interface ProfileStore {
  findProfile(userId: string): Promise<Profile | null>
  /** Van-e már ilyen felhasználónév (kis/nagybetű-független). */
  usernameExists(username: string): Promise<boolean>
  /** Beállítja a nevet és lezárja az onboardingot. Hamis, ha a felhasználó már le van zárva (nincs mit módosítani). */
  finishOnboarding(userId: string, data: OnboardingInput): Promise<boolean>
  /** Beállítja (vagy null-lal törli) a profilkép URL-jét. */
  setImage(userId: string, image: string | null): Promise<void>
  /** Az adatbázis egyedi-kulcs hibája (pl. foglalt felhasználónév, ha két kérés egyszerre érkezik). */
  isUniqueViolation(error: unknown): boolean
}

export async function getProfile(store: ProfileStore, userId: string): Promise<Profile> {
  const profile = await store.findProfile(userId)
  if (!profile) throw new ProfileError('NOT_FOUND')
  return profile
}

export async function isUsernameAvailable(store: ProfileStore, username: string): Promise<boolean> {
  return !(await store.usernameExists(username))
}

/**
 * Az onboarding lezárása. Foglalt névnél USERNAME_TAKEN (előre ellenőrizve, és ha két kérés versenyez,
 * az adatbázis egyedi-kulcsa védi), kész profilnál ALREADY_ONBOARDED: a felhasználónév nem módosítható később.
 */
export async function completeOnboarding(store: ProfileStore, userId: string, data: OnboardingInput): Promise<void> {
  if (await store.usernameExists(data.username)) {
    const current = await store.findProfile(userId)
    if (current?.username !== data.username || current.isOnboarded) throw new ProfileError('USERNAME_TAKEN')
  }
  try {
    const changed = await store.finishOnboarding(userId, data)
    if (!changed) throw new ProfileError('ALREADY_ONBOARDED')
  } catch (error) {
    if (store.isUniqueViolation(error)) throw new ProfileError('USERNAME_TAKEN')
    throw error
  }
}

/**
 * Új profilkép: a böngésző már feltöltötte a tárhelyre, ide csak az útvonal érkezik.
 * Csak a saját mappádba feltöltött kép állítható be (a `publicUrl` az útvonalból nyilvános URL-t készít).
 */
export async function setAvatar(store: ProfileStore, userId: string, path: string, publicUrl: (path: string) => string): Promise<void> {
  if (!isOwnAvatarPath(userId, path)) throw new ProfileError('INVALID_AVATAR')
  await store.setImage(userId, publicUrl(path))
}

/** A profilkép törlése: a UI ezután a monogramot mutatja. */
export async function clearAvatar(store: ProfileStore, userId: string): Promise<void> {
  await store.setImage(userId, null)
}