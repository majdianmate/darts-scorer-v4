import { WALLET_ERROR_MESSAGES, isWalletErrorCode, type WalletErrorCode } from './wallet-error-codes'

/** A pénztárca hibája: kóddal és olvasható üzenettel. */
export class WalletError extends Error {
  override readonly name = 'WalletError'
  readonly code: WalletErrorCode

  constructor(code: WalletErrorCode, message: string = WALLET_ERROR_MESSAGES[code], options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  static is(error: unknown): error is WalletError {
    return error instanceof WalletError
  }

  /** Az adatbázis-függvény (wallet_apply) hibaüzenetéből kód. */
  static fromDb(error: unknown): WalletError {
    const raw = error instanceof Error ? error.message : ''
    if (raw.includes('WALLET_INSUFFICIENT')) return new WalletError('INSUFFICIENT', undefined, { cause: error })
    if (raw.includes('WALLET_USER_NOT_FOUND')) return new WalletError('USER_NOT_FOUND', undefined, { cause: error })
    return new WalletError('UNKNOWN', undefined, { cause: error })
  }

  /** Bármilyen elkapott hibából WalletError (a szerverről csak az üzenet érkezik, ebből találja vissza a kódot). */
  static from(error: unknown): WalletError {
    if (error instanceof WalletError) return error
    const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
    const known = isWalletErrorCode(raw)
      ? raw
      : (Object.keys(WALLET_ERROR_MESSAGES) as WalletErrorCode[]).find((c) => c !== 'UNKNOWN' && raw.includes(WALLET_ERROR_MESSAGES[c]))
    if (known) return new WalletError(known, undefined, { cause: error })
    if (import.meta.env.DEV) {
      console.error('[WalletError.from] váratlan hiba:', error)
      return new WalletError('UNKNOWN', `UNKNOWN (dev): ${raw.slice(-600) || 'nincs üzenet'}`, { cause: error })
    }
    return new WalletError('UNKNOWN', undefined, { cause: error })
  }
}