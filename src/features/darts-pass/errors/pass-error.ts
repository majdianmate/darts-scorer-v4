import { PASS_ERROR_MESSAGES, isPassErrorCode, type PassErrorCode } from './pass-error-codes'

/** A Darts Pass hibája: kóddal és olvasható üzenettel. */
export class PassError extends Error {
  override readonly name = 'PassError'
  readonly code: PassErrorCode

  constructor(code: PassErrorCode, message: string = PASS_ERROR_MESSAGES[code], options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  static is(error: unknown): error is PassError {
    return error instanceof PassError
  }

  /** Az adatbázis-függvény (wallet_apply) hibaüzenetéből kód. */
  static fromDb(error: unknown): PassError {
    const raw = error instanceof Error ? error.message : ''
    if (raw.includes('WALLET_INSUFFICIENT')) return new PassError('INSUFFICIENT', undefined, { cause: error })
    if (raw.includes('WALLET_USER_NOT_FOUND')) return new PassError('USER_NOT_FOUND', undefined, { cause: error })
    return new PassError('UNKNOWN', undefined, { cause: error })
  }

  /** Bármilyen elkapott hibából PassError (a szerverről csak az üzenet érkezik, ebből találja vissza a kódot). */
  static from(error: unknown): PassError {
    if (error instanceof PassError) return error
    const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
    const known = isPassErrorCode(raw)
      ? raw
      : (Object.keys(PASS_ERROR_MESSAGES) as PassErrorCode[]).find((c) => c !== 'UNKNOWN' && raw.includes(PASS_ERROR_MESSAGES[c]))
    if (known) return new PassError(known, undefined, { cause: error })
    if (import.meta.env.DEV) {
      console.error('[PassError.from] váratlan hiba:', error)
      return new PassError('UNKNOWN', `UNKNOWN (dev): ${raw.slice(-600) || 'nincs üzenet'}`, { cause: error })
    }
    return new PassError('UNKNOWN', undefined, { cause: error })
  }
}