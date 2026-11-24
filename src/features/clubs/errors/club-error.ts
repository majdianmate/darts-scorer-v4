import { CLUB_ERROR_MESSAGES, isClubErrorCode, type ClubErrorCode } from './club-error-codes'

export class ClubError extends Error {
  override readonly name = 'ClubError'
  readonly code: ClubErrorCode

  // Szerveren az üzenet = a kód (ez jut át a hálózaton). A kliens olvasható üzenetet ad meg.
  constructor(code: ClubErrorCode, message: string = code) {
    super(message)
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  static is(error: unknown): error is ClubError {
    return error instanceof ClubError
  }

  /** Kliens oldalon bármilyen hibából ClubError-t csinál (olvasható üzenettel). Ez váltja ki a map függvényt. */
  static from(error: unknown): ClubError {
    if (ClubError.is(error)) return error
    const message = error instanceof Error ? error.message : ''
    const code: ClubErrorCode = isClubErrorCode(message) ? message : 'UNKNOWN'
    return new ClubError(code, CLUB_ERROR_MESSAGES[code])
  }
}