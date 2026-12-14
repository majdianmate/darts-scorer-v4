// features/auth/services/avatar.service.ts
import { supabase } from '#/lib/supabase'
import { AuthError, mapAuthError } from '../../../lib/errors'
import { toUser } from '../../../lib/convert-to-user'
import type { UserType } from '../../../lib/auth.types'
import { resizeToSquare } from '../utils/resize-image'
import { requireUserId } from '../../../server/session.service'

const BUCKET = 'avatars'
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_INPUT_BYTES = 5 * 1024 * 1024 // feltöltés előtti (nyers) kép, a kicsinyítés után kisebb lesz

/** A saját mappában lévő összes fájl törlése, kivéve az `exceptName`-et. */
async function removeOldFiles(userId: string, exceptName?: string) {
  const { data: files } = await supabase.storage.from(BUCKET).list(userId)
  const toRemove = (files ?? [])
    .map((f) => f.name)
    .filter((name) => name !== exceptName)
    .map((name) => `${userId}/${name}`)

  if (toRemove.length > 0) await supabase.storage.from(BUCKET).remove(toRemove)
}

async function setProfileImage(userId: string, image: string | null): Promise<UserType> {
  const { data, error } = await supabase
    .from('users')
    .update({ image })
    .eq('id', userId)
    .select('*')
    .single()
  if (error) throw mapAuthError(error)
  return toUser(data)
}

export async function uploadAvatar(file: File): Promise<UserType> {
  const userId = await requireUserId()

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new AuthError('INVALID_FILE', 'Please choose a JPG, PNG or WebP image.')
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new AuthError('INVALID_FILE', 'The image is too large (max 5 MB).')
  }

  let blob: Blob
  try {
    blob = await resizeToSquare(file)
  } catch (cause) {
    throw new AuthError('INVALID_FILE', 'This image could not be processed.', { cause })
  }

  const fileName = `avatar-${Date.now()}.webp`
  const path = `${userId}/${fileName}`

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: 'image/webp',
    cacheControl: '31536000', // az URL úgyis változik minden feltöltésnél
  })
  if (uploadError) {
    throw new AuthError('UPLOAD_FAILED', 'Could not upload the image. Please try again.', {
      cause: uploadError,
    })
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)

  let profile: UserType
  try {
    profile = await setProfileImage(userId, data.publicUrl)
  } catch (e) {
    // Ne maradjon árva fájl, ha a profil mentése elbukott
    await supabase.storage.from(BUCKET).remove([path])
    throw e
  }

  await removeOldFiles(userId, fileName) // a régi képek takarítása
  return profile
}

/** Képet töröl, a profil `image` mezője null lesz (a UI monogramot mutat). */
export async function removeAvatar(): Promise<UserType> {
  const userId = await requireUserId()
  const profile = await setProfileImage(userId, null)
  await removeOldFiles(userId)
  return profile
}