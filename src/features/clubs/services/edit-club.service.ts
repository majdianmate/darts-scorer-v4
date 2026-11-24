import { removeBannerFile, removeOldBanners, uploadBanner } from './banner.service'
import { updateClub } from './update-club.service'
import type { UpdateClubInput } from '../types/club.types'

/** Szerkesztés: csak a megadott mezők változnak. banner: File = csere, null = törlés, undefined = marad. */
export async function editClub(input: UpdateClubInput): Promise<void> {
  let uploaded: Awaited<ReturnType<typeof uploadBanner>> | null = null
  let banner: string | null | undefined

  if (input.banner instanceof File) {
    uploaded = await uploadBanner(input.id, input.banner)
    banner = uploaded.url
  } else if (input.banner === null) {
    banner = null
  }

  try {
    await updateClub({ data: { clubId: input.id, name: input.name, color: input.color, banner } })
  } catch (e) {
    if (uploaded) await removeBannerFile(uploaded.path).catch(() => {}) // ne maradjon árva fájl
    throw e
  }

  if (input.banner !== undefined) await removeOldBanners(input.id, uploaded?.fileName).catch(() => {})
}