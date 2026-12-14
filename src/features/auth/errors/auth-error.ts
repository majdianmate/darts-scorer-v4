import { defineErrors, type ErrorOf } from '#/lib/errors/define-errors'

/** A belépés és a fiók hibái. A kódokat a Supabase hibakódjaiból fordítjuk (lásd `fromSupabase`). */
export const AuthError = defineErrors('Auth', {
  INVALID_CREDENTIALS: 'Invalid email or password.',
  NOT_VERIFIED: 'Please verify your email before signing in.',
  EMAIL_TAKEN: 'An account with this email already exists.',
  USERNAME_TAKEN: 'This username is already taken.',
  WEAK_PASSWORD: 'This password is too weak.',
  SAME_PASSWORD: 'The new password must be different from the old one.',
  RATE_LIMIT: 'Too many attempts. Please try again later.',
  ACCOUNT_CREATION_FAILED: 'Could not create the account. The username or email may already be taken.',
})
export type AuthError = ErrorOf<typeof AuthError>

type AuthCode = ConstructorParameters<typeof AuthError>[0]

interface SupabaseLikeError {
  code?: string
  message?: string
}

/** Supabase-hibakód → [saját kód, melyik űrlapmezőhöz tartozik]. Új hibakód = egy sor. */
const BY_SUPABASE_CODE: Record<string, readonly [AuthCode, field?: string]> = {
  invalid_credentials: ['INVALID_CREDENTIALS'],
  email_not_confirmed: ['NOT_VERIFIED'],
  user_already_exists: ['EMAIL_TAKEN', 'email'],
  email_exists: ['EMAIL_TAKEN', 'email'],
  weak_password: ['WEAK_PASSWORD'],
  over_request_rate_limit: ['RATE_LIMIT'],
  over_email_send_rate_limit: ['RATE_LIMIT'],
  same_password: ['SAME_PASSWORD'],
  '23505': ['USERNAME_TAKEN', 'username'], // az adatbázis egyedi-kulcs hibája
  '42501': ['FORBIDDEN'],
  unexpected_failure: ['ACCOUNT_CREATION_FAILED'],
}

/** A Supabase (vagy az adatbázis) hibájából AuthError. Mindent kezel, a hálózati hibát is. */
export function fromSupabase(error: unknown): AuthError {
  if (AuthError.is(error)) return error
  const e: SupabaseLikeError = typeof error === 'object' && error !== null ? error : {}

  const hit = e.code ? BY_SUPABASE_CODE[e.code] : undefined
  if (hit) return new AuthError(hit[0], AuthError.messages[hit[0]], { cause: error, field: hit[1] })

  // A felhasználó-létrehozó adatbázis-trigger elbukott (pl. foglalt felhasználónév)
  if (e.message?.includes('Database error saving new user')) {
    return new AuthError('ACCOUNT_CREATION_FAILED', AuthError.messages.ACCOUNT_CREATION_FAILED, { cause: error })
  }

  return new AuthError('UNKNOWN', AuthError.messages.UNKNOWN, { cause: error })
}