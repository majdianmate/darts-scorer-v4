/** Minden feature-ben ugyanúgy létező hibák (belépés nélkül, tiltott, ismeretlen). Automatikusan része minden hibatípusnak. */
const COMMON_MESSAGES = {
    UNAUTHENTICATED: 'Please sign in first.',
    FORBIDDEN: 'You are not allowed to do that.',
    UNKNOWN: 'Something went wrong.',
  } as const
  
  interface ErrorOptions {
    cause?: unknown
    /** Melyik űrlapmezőhöz tartozik a hiba (pl. 'email'), hogy az űrlap a mező alatt mutathassa. */
    field?: string
  }
  
  /**
   * HIBATÍPUS-GYÁR: egy hibatípus (pl. WalletError) = egyetlen hívás, a kódok és az olvasható üzeneteik felsorolásával.
   *
   *   export const WalletError = defineErrors('Wallet', { INSUFFICIENT: 'Not enough Wolfram.' })
   *   export type WalletError = InstanceType<typeof WalletError>
   *
   *   throw new WalletError('INSUFFICIENT')   // a szerveren: az üzenet = a kód (csak ez jut át a hálózaton)
   *   WalletError.from(e)                     // a kliensen: bármilyen hibából WalletError, olvasható üzenettel
   *
   * Az adatbázis-függvények hibaüzenetét a `db` térkép fordítja kóddá: { WALLET_INSUFFICIENT: 'INSUFFICIENT' }.
   * A `fields` térkép megmondja, melyik űrlapmezőhöz tartozik egy hiba: { USERNAME_TAKEN: 'username' }. Így az űrlap a mező alatt mutatja.
   */
  export function defineErrors<const M extends Record<string, string>>(
    name: string,
    messages: M,
    options: { db?: Record<string, keyof M & string>; fields?: Partial<Record<keyof M & string, string>> } = {},
  ) {
    const all = { ...COMMON_MESSAGES, ...messages } as Record<string, string> & M & typeof COMMON_MESSAGES
    type Code = (keyof M | keyof typeof COMMON_MESSAGES) & string
  
    class DomainError extends Error {
      static readonly messages = all
      override readonly name = `${name}Error`
      readonly code: Code
      readonly field?: string
  
      constructor(code: Code, message: string = code, opts: ErrorOptions = {}) {
        super(message, { cause: opts.cause })
        Object.setPrototypeOf(this, new.target.prototype)
        this.code = code
        this.field = opts.field ?? (options.fields as Record<string, string> | undefined)?.[code]
      }
  
      static is(error: unknown): error is DomainError {
        return error instanceof DomainError
      }
  
      static isCode(value: string): value is Code {
        return Object.hasOwn(all, value)
      }
  
      /** Bármilyen elkapott hibából ilyen típusú hiba, olvasható üzenettel. A szerverről csak az üzenet (= a kód) érkezik. */
      static from(error: unknown): DomainError {
        if (error instanceof DomainError) return error
        const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
        if (DomainError.isCode(raw)) return new DomainError(raw, all[raw], { cause: error })
        if (import.meta.env?.DEV) console.error(`[${name}Error.from] váratlan hiba:`, error)
        return new DomainError('UNKNOWN', all.UNKNOWN, { cause: error })
      }
  
      /** Az adatbázis-függvény hibaüzenetéből kód (a `db` térkép alapján). */
      static fromDb(error: unknown): DomainError {
        const raw = error instanceof Error ? error.message : ''
        for (const [needle, code] of Object.entries(options.db ?? {})) {
          if (raw.includes(needle)) return new DomainError(code, undefined, { cause: error })
        }
        return new DomainError('UNKNOWN', undefined, { cause: error })
      }
    }
  
    return DomainError
  }
  
  /** A gyár által adott hibatípus példányának típusa. */
  export type ErrorOf<T extends abstract new (...args: never[]) => unknown> = InstanceType<T>