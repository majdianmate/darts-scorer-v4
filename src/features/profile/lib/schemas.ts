import { z } from 'zod'

/** Felhasználónév: kisbetű, szám, aláhúzás, 3-20 karakter (egyezzen az adatbázis CHECK szabályával). */
export const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/

export const username = z
  .string()
  .trim()
  .toLowerCase()
  .regex(USERNAME_REGEX, '3–20 characters: letters, numbers, underscore')

/** Onboarding: a megjelenített név és a felhasználónév. */
export const onboardingSchema = z.object({
  displayName: z.string().trim().min(2, 'At least 2 characters').max(30, 'Max 30 characters'),
  username,
})

/** Profil szerkesztése: teljes név és megjelenített név. */
export const profileSchema = z.object({
  name: z.string().trim().min(2, 'At least 2 characters').max(60, 'Max 60 characters'),
  displayName: z.string().trim().min(2, 'At least 2 characters').max(30, 'Max 30 characters'),
})

export type OnboardingInput = z.infer<typeof onboardingSchema>
export type ProfileInput = z.infer<typeof profileSchema>