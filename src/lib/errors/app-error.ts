/**
 * Az alap hiba, amit a szerver-oldali közös kód (pl. az `authed` middleware) dob.
 * A `code` megegyezik az üzenettel, így a feature-ök saját hibaosztályai
 * (pl. `ClubError.from()`) az üzenet alapján továbbra is felismerik.
 */
export type AppErrorCode = 'UNAUTHENTICATED' | 'FORBIDDEN'

export class AppError extends Error {
  readonly code: AppErrorCode

  constructor(code: AppErrorCode) {
    super(code)
    this.name = 'AppError'
    this.code = code
  }

  static is(e: unknown): e is AppError {
    return e instanceof AppError
  }
}