import { z } from 'zod'

export const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/ // egyezzen a DB CHECK constrainttel

const nameField = z.string().trim().min(2, 'At least 2 characters').max(60, 'Max 60 characters')
const displayNameField = z.string().trim().min(2, 'At least 2 characters').max(30, 'Max 30 characters')
const usernameField = z
  .string()
  .trim()
  .toLowerCase()
  .regex(USERNAME_REGEX, '3–20 characters: letters, numbers, underscore')
const emailField = z.string().trim().email('Enter a valid email')
const newPasswordField = z.string().min(8, 'At least 8 characters').max(72, 'Max 72 characters')
const repeatField = z.string().min(1, 'Repeat your password')

const samePassword = (d: { password: string; confirmPassword: string }) => d.password === d.confirmPassword
const samePasswordIssue = { path: ['confirmPassword'], message: 'Passwords do not match' }

/** A regisztráció teljes sémája: ezt kapja a service. */
export const signUpSchema = z
  .object({
    name: nameField,
    displayName: displayNameField,
    username: usernameField,
    email: emailField,
    password: newPasswordField,
    confirmPassword: repeatField,
  })
  .refine(samePassword, samePasswordIssue)

/** A 2 lépéses regisztráció lépésenkénti sémái (a UI használja). */
export const signUpAccountSchema = z
  .object({ email: emailField, password: newPasswordField, confirmPassword: repeatField })
  .refine(samePassword, samePasswordIssue)

export const signUpProfileSchema = z.object({
  name: nameField,
  displayName: displayNameField,
  username: usernameField,
})

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
})

export const forgotPasswordSchema = z.object({ email: emailField })

export const newPasswordSchema = z
  .object({ password: newPasswordField, confirmPassword: repeatField })
  .refine(samePassword, samePasswordIssue)

export const onboardingSchema = z.object({ displayName: displayNameField, username: usernameField })

export const profileSchema = z.object({ name: nameField, displayName: displayNameField })

export type SignUpValues = z.infer<typeof signUpSchema>
export type SignUpAccountValues = z.infer<typeof signUpAccountSchema>
export type SignInValues = z.infer<typeof signInSchema>
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
export type NewPasswordValues = z.infer<typeof newPasswordSchema>
export type OnboardingValues = z.infer<typeof onboardingSchema>
export type ProfileValues = z.infer<typeof profileSchema>
