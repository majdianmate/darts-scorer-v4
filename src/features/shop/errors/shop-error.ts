import { SHOP_ERROR_MESSAGES, isShopErrorCode, type ShopErrorCode } from './shop-error-codes'

/** A shop hibája: kóddal és olvasható üzenettel. */
export class ShopError extends Error {
  override readonly name = 'ShopError'
  readonly code: ShopErrorCode

  constructor(code: ShopErrorCode, message: string = SHOP_ERROR_MESSAGES[code], options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  static is(error: unknown): error is ShopError {
    return error instanceof ShopError
  }

  /** Az adatbázis-függvények (shop_buy, shop_buy_bundle, shop_equip, wallet_apply) hibaüzenetéből kód. */
  static fromDb(error: unknown): ShopError {
    const raw = error instanceof Error ? error.message : ''
    if (raw.includes('WALLET_INSUFFICIENT')) return new ShopError('INSUFFICIENT', undefined, { cause: error })
    if (raw.includes('SHOP_OWNED')) return new ShopError('ALREADY_OWNED', undefined, { cause: error })
    if (raw.includes('SHOP_NOT_OWNED')) return new ShopError('NOT_OWNED', undefined, { cause: error })
    if (raw.includes('WALLET_USER_NOT_FOUND')) return new ShopError('USER_NOT_FOUND', undefined, { cause: error })
    return new ShopError('UNKNOWN', undefined, { cause: error })
  }

  /** Bármilyen elkapott hibából ShopError (a szerverről csak az üzenet érkezik, ebből találja vissza a kódot). */
  static from(error: unknown): ShopError {
    if (error instanceof ShopError) return error
    const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
    const known = isShopErrorCode(raw)
      ? raw
      : (Object.keys(SHOP_ERROR_MESSAGES) as ShopErrorCode[]).find((c) => c !== 'UNKNOWN' && raw.includes(SHOP_ERROR_MESSAGES[c]))
    if (known) return new ShopError(known, undefined, { cause: error })
    if (import.meta.env.DEV) {
      console.error('[ShopError.from] váratlan hiba:', error)
      return new ShopError('UNKNOWN', `UNKNOWN (dev): ${raw.slice(-600) || 'nincs üzenet'}`, { cause: error })
    }
    return new ShopError('UNKNOWN', undefined, { cause: error })
  }
}