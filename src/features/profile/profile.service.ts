import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { signedIn } from '#/server/authed'
import { prisma } from '#/server/db'
import { supabase } from '#/lib/supabase'
import { AVATAR_BUCKET } from './lib/avatar-file'
import { clearAvatar, completeOnboarding, getProfile, isUsernameAvailable, setAvatar } from './profile.core'
import { onboardingSchema, username } from './lib/schemas'
import { profileStore } from './profile.store'

/**
 * A PROFIL SZERVER-FÜGGVÉNYEI. Mindegyik `signedIn`: az onboardingját még be nem fejezett felhasználó is hívhatja őket.
 * A szabályok a `profile.core.ts`-ben vannak; itt csak a belépés-ellenőrzés és az adatbázis bekötése történik.
 * (A `createServerFn(...)` hívást nem szabad segédfüggvénybe csomagolni, lásd a `server/authed.ts`.)
 */

/** A hívó saját profilja. */
export const getMyProfile = createServerFn({ method: 'GET' })
  .middleware([signedIn])
  .handler(async ({ context: { me } }) => getProfile(profileStore(prisma), me))

/** Szabad-e a felhasználónév. */
export const checkUsername = createServerFn({ method: 'GET' })
  .middleware([signedIn])
  .validator(z.object({ username }))
  .handler(async ({ data }) => isUsernameAvailable(profileStore(prisma), data.username))

/** Az onboarding lezárása: felhasználónév és megjelenített név. */
export const finishOnboarding = createServerFn({ method: 'POST' })
  .middleware([signedIn])
  .validator(onboardingSchema)
  .handler(async ({ data, context: { me } }) => completeOnboarding(profileStore(prisma), me, data))

/** Új profilkép beállítása a már feltöltött fájl útvonalából (csak a saját mappádból). */
export const setMyAvatar = createServerFn({ method: 'POST' })
  .middleware([signedIn])
  .validator(z.object({ path: z.string().min(1).max(200) }))
  .handler(async ({ data, context: { me } }) =>
    setAvatar(profileStore(prisma), me, data.path, (path) => supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path).data.publicUrl),
  )

/** A profilkép törlése (a profil `image` mezője null lesz). */
export const clearMyAvatar = createServerFn({ method: 'POST' })
  .middleware([signedIn])
  .handler(async ({ context: { me } }) => clearAvatar(profileStore(prisma), me))