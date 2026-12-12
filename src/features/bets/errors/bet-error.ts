import { BET_ERROR_MESSAGES, isBetErrorCode, type BetErrorCode } from './bet-error-codes'

/** A fogadások hibája: kóddal és olvasható üzenettel. */
export class BetError extends Error {
  override readonly name = 'BetError'
  readonly code: BetErrorCode

  constructor(code: BetErrorCode, message: string = BET_ERROR_MESSAGES[code], options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  static is(error: unknown): error is BetError {
    return error instanceof BetError
  }

  /** Az SQL-függvények (bet_place_entry, wallet_apply) hibaüzenetéből kód. */
  static fromDb(error: unknown): BetError {
    const raw = error instanceof Error ? error.message : ''
    const map: [string, BetErrorCode][] = [
      ['BET_NOT_FOUND', 'NOT_FOUND'],
      ['BET_CLOSED', 'CLOSED'],
      ['BET_OWN_MATCH', 'OWN_MATCH'],
      ['BET_STAKE_RANGE', 'STAKE_RANGE'],
      ['BET_STAKE_TOO_HIGH', 'STAKE_TOO_HIGH'],
      ['BET_ALREADY_JOINED', 'ALREADY_JOINED'],
      ['WALLET_INSUFFICIENT', 'INSUFFICIENT'],
    ]
    const hit = map.find(([needle]) => raw.includes(needle))
    return new BetError(hit ? hit[1] : 'UNKNOWN', undefined, { cause: error })
  }

  /** Bármilyen elkapott hibából BetError (a szerverről csak az üzenet érkezik, ebből találja vissza a kódot). */
  static from(error: unknown): BetError {
    if (error instanceof BetError) return error
    const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
    const known = isBetErrorCode(raw)
      ? raw
      : (Object.keys(BET_ERROR_MESSAGES) as BetErrorCode[]).find((c) => c !== 'UNKNOWN' && raw.includes(BET_ERROR_MESSAGES[c]))
    if (known) return new BetError(known, undefined, { cause: error })
    if (import.meta.env.DEV) {
      console.error('[BetError.from] váratlan hiba:', error)
      return new BetError('UNKNOWN', `UNKNOWN (dev): ${raw.slice(-600) || 'nincs üzenet'}`, { cause: error })
    }
    return new BetError('UNKNOWN', undefined, { cause: error })
  }
}