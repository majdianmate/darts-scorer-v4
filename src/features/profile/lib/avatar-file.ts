/** A profilkép feltöltésének szabályai. Tiszta függvények: a böngészőtől és a szervertől is független. */

export const AVATAR_BUCKET = 'avatars'
export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
/** A feltöltés előtti (nyers) kép felső határa; a kicsinyítés után a kép úgyis jóval kisebb. */
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024

/** Miért nem jó a kiválasztott fájl, vagy null, ha jó. */
export function avatarFileProblem(file: { type: string; size: number }): 'INVALID_FILE_TYPE' | 'FILE_TOO_LARGE' | null {
  if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) return 'INVALID_FILE_TYPE'
  if (file.size > AVATAR_MAX_BYTES) return 'FILE_TOO_LARGE'
  return null
}

/** A tárhely-útvonal: minden felhasználó a saját mappájába ment, és minden feltöltés új nevet kap (így az URL is változik). */
export const avatarPath = (userId: string, timestamp: number): string => `${userId}/avatar-${timestamp}.webp`

/** A megadott útvonal tényleg a felhasználó saját profilképe-e (más mappájára nem állíthat be képet). */
export function isOwnAvatarPath(userId: string, path: string): boolean {
  const prefix = `${userId}/`
  return path.startsWith(prefix) && /^avatar-\d+\.webp$/.test(path.slice(prefix.length))
}