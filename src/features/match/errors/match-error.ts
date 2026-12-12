import { isMatchErrorCode, MATCH_ERROR_MESSAGES, type MatchErrorCode } from './match-error-codes'

/** A meccs-műveletek hibája: kóddal és olvasható üzenettel (alapból a kód üzenete). */
export class MatchError extends Error {
  override readonly name = 'MatchError'
  readonly code: MatchErrorCode

  constructor(code: MatchErrorCode, message: string = MATCH_ERROR_MESSAGES[code], options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  static is(error: unknown): error is MatchError {
    return error instanceof MatchError
  }

  /**
   * Bármilyen elkapott hibából MatchError. A szerverről csak az üzenet érkezik át, ebből találja vissza a kódot
   * (a kód maga, vagy a kód üzenete, akár más szöveggel körülvéve); minden mást UNKNOWN-ra fordít.
   * Fejlesztés közben (dev) az eredeti üzenet is látszik, hogy ne kelljen találgatni.
   */
  static from(error: unknown): MatchError {
    if (error instanceof MatchError) return error

    const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
    const known = isMatchErrorCode(raw)
      ? raw
      : (Object.keys(MATCH_ERROR_MESSAGES) as MatchErrorCode[]).find((code) => code !== 'UNKNOWN' && raw.includes(MATCH_ERROR_MESSAGES[code]))
    if (known) return new MatchError(known, undefined, { cause: error })

    if (import.meta.env.DEV) {
      console.error('[MatchError.from] váratlan hiba:', error)
      return new MatchError('UNKNOWN', `UNKNOWN (dev): ${raw.slice(-600) || 'nincs üzenet'}`, { cause: error })
    }
    return new MatchError('UNKNOWN', undefined, { cause: error })
  }
}