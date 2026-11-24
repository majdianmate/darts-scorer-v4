import { CLUB_ERROR_MESSAGES, isClubErrorCode, type ClubErrorCode } from './club-error-codes'

/** A klub-/meccs-műveletek hibája: kóddal és olvasható üzenettel (alapból a kód üzenete). */
export class ClubError extends Error {
  override readonly name = 'ClubError'
  readonly code: ClubErrorCode

  constructor(code: ClubErrorCode, message: string = CLUB_ERROR_MESSAGES[code], options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  static is(error: unknown): error is ClubError {
    return error instanceof ClubError
  }

  /**
   * Bármilyen elkapott hibából ClubError. A szerver csak a kód-üzenetet küldi át, ezt építi vissza;
   * minden mást UNKNOWN-ra fordít. Fejlesztés közben (dev) az eredeti üzenet is látszik, hogy ne kelljen találgatni.
   */
  static from(error: unknown): ClubError {
    if (error instanceof ClubError) return error

    const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
    if (isClubErrorCode(raw)) return new ClubError(raw, undefined, { cause: error })

    if (import.meta.env.DEV) {
      console.error('[ClubError.from] váratlan hiba:', error)
      return new ClubError('UNKNOWN', `UNKNOWN (dev): ${raw.slice(-600) || 'nincs üzenet'}`, { cause: error })
    }
    return new ClubError('UNKNOWN', undefined, { cause: error })
  }
}