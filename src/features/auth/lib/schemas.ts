import { z } from 'zod'

/**
 * AZ ŰRLAPOK SZABÁLYAI (zod). Az űrlap ezekkel ellenőriz, mielőtt bármit elküldene.
 * Az üzenetek angolul vannak, mert a felhasználó ezt látja a mező alatt.
 * A regisztrációnál csak e-mail és jelszó kell: a nevet és a felhasználónevet később, az onboardingban választja.
 */

export const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'))

/** Új jelszó (regisztráció, jelszócsere): ennyi kell a szabályokhoz. */
export const newPassword = z.string().min(8, 'At least 8 characters').max(72, 'Max 72 characters')

const repeat = z.string().min(1, 'Repeat your password')

const samePassword = (d: { password: string; confirmPassword: string }) => d.password === d.confirmPassword
const samePasswordIssue = { path: ['confirmPassword'], message: 'Passwords do not match' }

/** Belépés: itt csak azt nézzük, hogy van-e kitöltve; a jelszó szabályait a regisztráció ellenőrzi. */
export const signInSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
})

/** Regisztráció: e-mail, jelszó kétszer, és a feltételek elfogadása. */
export const signUpSchema = z
  .object({
    email,
    password: newPassword,
    confirmPassword: repeat,
    terms: z.boolean().refine((accepted) => accepted, 'Accept the terms to continue'),
  })
  .refine(samePassword, samePasswordIssue)

export const forgotPasswordSchema = z.object({ email })

export const newPasswordSchema = z.object({ password: newPassword, confirmPassword: repeat }).refine(samePassword, samePasswordIssue)

export type SignInInput = z.infer<typeof signInSchema>
export type SignUpInput = z.infer<typeof signUpSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type NewPasswordInput = z.infer<typeof newPasswordSchema>