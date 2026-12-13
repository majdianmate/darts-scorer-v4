import { CARD_ERROR_MESSAGES, isCardErrorCode, type CardErrorCode } from './card-error-codes'

/** A kártyák hibája: kóddal és olvasható üzenettel. */
export class CardError extends Error {
  override readonly name = 'CardError'
  readonly code: CardErrorCode

  constructor(code: CardErrorCode, message: string = CARD_ERROR_MESSAGES[code], options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  static is(error: unknown): error is CardError {
    return error instanceof CardError
  }

  /** Bármilyen elkapott hibából CardError (a szerverről csak az üzenet érkezik, ebből találja vissza a kódot). */
  static from(error: unknown): CardError {
    if (error instanceof CardError) return error
    const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
    const known = isCardErrorCode(raw)
      ? raw
      : (Object.keys(CARD_ERROR_MESSAGES) as CardErrorCode[]).find((c) => c !== 'UNKNOWN' && raw.includes(CARD_ERROR_MESSAGES[c]))
    if (known) return new CardError(known, undefined, { cause: error })
    if (import.meta.env.DEV) {
      console.error('[CardError.from] váratlan hiba:', error)
      return new CardError('UNKNOWN', `UNKNOWN (dev): ${raw.slice(-600) || 'nincs üzenet'}`, { cause: error })
    }
    return new CardError('UNKNOWN', undefined, { cause: error })
  }
}