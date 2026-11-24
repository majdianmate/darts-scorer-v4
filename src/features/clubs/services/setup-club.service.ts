import { addGuest } from './add-guest.service'
import { assertBannerFile, uploadBanner } from './banner.service'
import { createClub } from './create-club.service'
import { updateClub } from './update-club.service'
import type { CreateClubInput, CreateClubResult } from '../types/club.types'

/**
 * Klub létrehozása, a teljes menet: klub (+ meghívott felhasználók) → vendégek → banner.
 * A banner és a vendégek hibája nem dobja vissza a klubot: az eredményben jelezzük, mi nem sikerült.
 */
export async function setupClub(input: CreateClubInput): Promise<CreateClubResult> {
  if (input.banner) assertBannerFile(input.banner) // hiba esetén még semmi nem jött létre

  const { id: clubId } = await createClub({ data: { name: input.name, color: input.color, userIds: input.userIds ?? [] } })

  const failedGuests: string[] = []
  for (const name of new Set((input.guestNames ?? []).map((n) => n.trim()).filter(Boolean))) {
    try {
      await addGuest({ data: { clubId, name } })
    } catch {
      failedGuests.push(name)
    }
  }

  let bannerFailed = false
  let bannerError: string | undefined
  if (input.banner) {
    try {
      const banner = await uploadBanner(clubId, input.banner)
      await updateClub({ data: { clubId, banner: banner.url } })
    } catch (e) {
      console.error('[clubs] banner upload failed', e)
      bannerFailed = true
      bannerError = e instanceof Error ? e.message : String(e)
    }
  }

  return { clubId, bannerFailed, bannerError, failedGuests }
}