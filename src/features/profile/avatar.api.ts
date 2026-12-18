import { supabase } from '#/lib/supabase'
import { ProfileError } from './errors/profile-error'
import { AVATAR_BUCKET, avatarFileProblem, avatarPath } from './lib/avatar-file'
import { resizeToSquare } from './lib/resize-image'
import { clearMyAvatar, setMyAvatar } from './profile.service'

/**
 * A PROFILKÉP FELTÖLTÉSE ÉS TÖRLÉSE. A fájlt a böngésző teszi a tárhelyre (a saját mappájába),
 * a profil `image` mezőjét viszont a saját szerver-függvényünk állítja (lásd `profile.service.ts`).
 */

const fail = (code: 'IMAGE_UNREADABLE' | 'UPLOAD_FAILED', cause?: unknown) =>
  new ProfileError(code, ProfileError.messages[code], { cause })

/** A saját mappában lévő összes fájl törlése, kivéve az `exceptName`-et. A takarítás nem kritikus, ezért a hibáit nem dobja. */
async function removeOldFiles(userId: string, exceptName?: string) {
  const { data: files } = await supabase.storage.from(AVATAR_BUCKET).list(userId)
  const toRemove = (files ?? []).map((f) => f.name).filter((name) => name !== exceptName).map((name) => `${userId}/${name}`)
  if (toRemove.length > 0) await supabase.storage.from(AVATAR_BUCKET).remove(toRemove)
}

export async function uploadAvatar(userId: string, file: File): Promise<void> {
  const problem = avatarFileProblem(file)
  if (problem) throw new ProfileError(problem, ProfileError.messages[problem])

  let blob: Blob
  try {
    blob = await resizeToSquare(file)
  } catch (cause) {
    throw fail('IMAGE_UNREADABLE', cause)
  }

  const path = avatarPath(userId, Date.now())
  const { error } = await supabase.storage.from(AVATAR_BUCKET).upload(path, blob, {
    contentType: 'image/webp',
    cacheControl: '31536000', // az URL úgyis változik minden feltöltésnél
  })
  if (error) throw fail('UPLOAD_FAILED', error)

  try {
    await setMyAvatar({ data: { path } })
  } catch (e) {
    await supabase.storage.from(AVATAR_BUCKET).remove([path]) // ne maradjon árva fájl
    throw e
  }
  await removeOldFiles(userId, path.split('/')[1]) // a régi képek takarítása
}

/** Törli a profilképet: a profil `image` mezője null lesz, a fájlok is törlődnek. */
export async function removeAvatar(userId: string): Promise<void> {
  await clearMyAvatar()
  await removeOldFiles(userId)
}