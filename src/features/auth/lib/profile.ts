import { z } from 'zod'
import { createKeys } from '#/lib/query-keys'

/**
 * A FELHASZNÁLÓ PROFILJA (a public.users tábla egy sora). Az adatbázis snake_case oszlopokat ad,
 * az app camelCase mezőket használ; az átalakítást egyetlen séma végzi, így hibás adat nem csúszhat át észrevétlenül.
 */
const profileRow = z
  .object({
    id: z.string(),
    email: z.string(),
    name: z.string(),
    display_name: z.string(),
    username: z.string(),
    image: z.string().nullable(),
    color: z.string().nullable(),
    is_admin: z.boolean(),
    is_verified: z.boolean(),
    is_onboarded: z.boolean(),
    created_at: z.coerce.date(),
  })
  .transform((r) => ({
    id: r.id,
    email: r.email,
    name: r.name,
    displayName: r.display_name,
    username: r.username,
    image: r.image,
    color: r.color,
    isAdmin: r.is_admin,
    isVerified: r.is_verified,
    isOnboarded: r.is_onboarded,
    createdAt: r.created_at,
  }))

export type Profile = z.output<typeof profileRow>

/** Csak ezeket az oszlopokat kérjük le (nem `select('*')`): új oszlop az adatbázisban nem szivárog át magától. */
export const PROFILE_COLUMNS = 'id, email, name, display_name, username, image, color, is_admin, is_verified, is_onboarded, created_at'

/** Egy adatbázis-sorból Profile. Hibás vagy hiányos sornál hibát dob. */
export function toProfile(row: unknown): Profile {
  return profileRow.parse(row)
}

export const profileKeys = createKeys('profile')