// features/auth/errors/map-auth-error.ts
import { AuthError } from './auth-error'

interface SupabaseLikeError { code?: string; message: string }
interface MapContext { email?: string }

const isSupabaseLike = (e: unknown): e is SupabaseLikeError =>
  typeof e === 'object' && e !== null && typeof (e as { message?: unknown }).message === 'string'

/** Supabase/PostgREST hiba -> AuthError */
export function mapAuthError(error: SupabaseLikeError, ctx: MapContext = {}): AuthError {
  const opts = { cause: error }

  switch (error.code) {
    case 'invalid_credentials':
      return new AuthError('INVALID_CREDENTIALS', 'Invalid email/username or password.', opts)
    case 'email_not_confirmed':
      return new AuthError('NOT_VERIFIED', 'Please verify your email before signing in.', { ...opts, email: ctx.email })
    case 'user_already_exists':
    case 'email_exists':
      return new AuthError('EMAIL_TAKEN', 'An account with this email already exists.', { ...opts, field: 'email' })
    case 'weak_password':
      return new AuthError('WEAK_PASSWORD', 'This password is too weak.', opts)
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return new AuthError('RATE_LIMIT', 'Too many attempts. Please try again later.', opts)
    case 'same_password':
        return new AuthError('SAME_PASSWORD', 'The new password must be different from the old one.', opts)
    case '23505':
        return new AuthError('USERNAME_TAKEN', 'This username is already taken.', { ...opts, field: 'username' })
    case '42501':
      return new AuthError('FORBIDDEN', "You don't have permission to do that.", opts)
  }

  // A DB trigger elbukott (pl. unique violation)
  if (error.code === 'unexpected_failure' || error.message.includes('Database error saving new user')) {
    return new AuthError(
      'ACCOUNT_CREATION_FAILED',
      'Could not create the account. The username or email may already be taken.',
      opts,
    )
  }

  return new AuthError('UNKNOWN', 'Something went wrong. Please try again.', opts)
}

/** Bármit AuthError-rá alakít (hálózati hibát is) */
export function toAuthError(error: unknown, ctx: MapContext = {}): AuthError {
  if (AuthError.is(error)) return error
  if (isSupabaseLike(error)) return mapAuthError(error, ctx)
  return new AuthError('UNKNOWN', 'Something went wrong. Please try again.', { cause: error })
}