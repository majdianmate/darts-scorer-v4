// features/auth/schemas/auth.schemas.ts
import { z } from 'zod'

export const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/ // egyezzen a DB CHECK constrainttel

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'At least 2 characters')
      .max(60, 'Max 60 characters'),
    displayName: z
      .string()
      .trim()
      .min(2, 'At least 2 characters')
      .max(30, 'Max 30 characters'),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(USERNAME_REGEX, '3–20 characters: letters, numbers, underscore'),
    email: z.string().trim().email('Enter a valid email'),
    password: z
      .string()
      .min(8, 'At least 8 characters')
      .max(72, 'Max 72 characters'),
    confirmPassword: z.string().min(1, 'Repeat your password'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

// features/auth/schemas/auth.schemas.ts
export const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export type SignInValues = z.infer<typeof signInSchema>

export type SignUpValues = z.infer<typeof signUpSchema>
