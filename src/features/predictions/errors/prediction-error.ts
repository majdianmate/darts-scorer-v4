export const PREDICTION_ERROR_MESSAGES = {
  FORBIDDEN: 'Only admins can open the prediction models.',
  UNKNOWN: 'Something went wrong while loading the prediction data.',
} as const

export type PredictionErrorCode = keyof typeof PREDICTION_ERROR_MESSAGES

/** A predikciós oldal hibája: kóddal és olvasható üzenettel. */
export class PredictionError extends Error {
  override readonly name = 'PredictionError'
  readonly code: PredictionErrorCode

  constructor(code: PredictionErrorCode, options: { cause?: unknown } = {}) {
    super(PREDICTION_ERROR_MESSAGES[code], { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  /** Bármilyen elkapott hibából PredictionError (a szerverről csak az üzenet érkezik, ebből találja vissza a kódot). */
  static from(error: unknown): PredictionError {
    if (error instanceof PredictionError) return error
    const raw = error instanceof Error ? error.message : ''
    const forbidden = raw.includes(PREDICTION_ERROR_MESSAGES.FORBIDDEN) || raw.includes('FORBIDDEN')
    return new PredictionError(forbidden ? 'FORBIDDEN' : 'UNKNOWN', { cause: error })
  }
}
