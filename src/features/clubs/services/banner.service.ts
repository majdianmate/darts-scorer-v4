import { supabase } from '#/lib/supabase'
import { ClubError } from '../errors'
import { resizeToBanner } from '../lib/resize-banner'

const BUCKET = 'club-banners'
const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024

export function assertBannerFile(file: File) {
  if (!TYPES.includes(file.type) || file.size > MAX_BYTES) throw new ClubError('INVALID_FILE', 'Please choose a JPG, PNG or WebP image under 5 MB.')
}

/** 3:1-re vágja és feltölti a '<club_id>/banner-<ts>.webp' útvonalra; a publikus URL-t adja vissza. */
export async function uploadBanner(clubId: string, file: File): Promise<{ url: string; path: string; fileName: string }> {
  assertBannerFile(file)
  let blob: Blob
  try { blob = await resizeToBanner(file) } catch (cause) { throw new ClubError('INVALID_FILE', 'This image could not be processed.', { cause }) }
  const fileName = `banner-${Date.now()}.${blob.type === 'image/jpeg' ? 'jpg' : 'webp'}`
  const path = `${clubId}/${fileName}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || 'image/webp', cacheControl: '31536000' })
  if (error) throw new ClubError('UPLOAD_FAILED', `Could not upload the image: ${error.message}`, { cause: error })
  return { url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl, path, fileName }
}

export async function removeBannerFile(path: string) {
  await supabase.storage.from(BUCKET).remove([path])
}

/** A klub korábbi bannerjeinek törlése (best effort), az exceptName kivételével. */
export async function removeOldBanners(clubId: string, exceptName?: string) {
  const { data: files } = await supabase.storage.from(BUCKET).list(clubId)
  const old = (files ?? []).map((f) => f.name).filter((n) => n !== exceptName).map((n) => `${clubId}/${n}`)
  if (old.length) await supabase.storage.from(BUCKET).remove(old)
}
