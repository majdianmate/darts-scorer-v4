import { DASHBOARD_ERROR_MESSAGES, isDashboardErrorCode, type DashboardErrorCode } from './dashboard-error-codes'

/** A dashboard hibája: kóddal és olvasható üzenettel. */
export class DashboardError extends Error {
  override readonly name = 'DashboardError'
  readonly code: DashboardErrorCode

  constructor(code: DashboardErrorCode, message: string = DASHBOARD_ERROR_MESSAGES[code], options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  static is(error: unknown): error is DashboardError {
    return error instanceof DashboardError
  }

  /** Bármilyen elkapott hibából DashboardError (a szerverről csak az üzenet érkezik, ebből találja vissza a kódot). */
  static from(error: unknown): DashboardError {
    if (error instanceof DashboardError) return error
    const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
    const known = isDashboardErrorCode(raw)
      ? raw
      : (Object.keys(DASHBOARD_ERROR_MESSAGES) as DashboardErrorCode[]).find((c) => c !== 'UNKNOWN' && raw.includes(DASHBOARD_ERROR_MESSAGES[c]))
    if (known) return new DashboardError(known, undefined, { cause: error })
    if (import.meta.env.DEV) {
      console.error('[DashboardError.from] váratlan hiba:', error)
      return new DashboardError('UNKNOWN', `UNKNOWN (dev): ${raw.slice(-600) || 'nincs üzenet'}`, { cause: error })
    }
    return new DashboardError('UNKNOWN', undefined, { cause: error })
  }
}