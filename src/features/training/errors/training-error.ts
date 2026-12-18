export const TRAINING_ERROR_MESSAGES = {
  NOT_FOUND: 'This training session does not exist (anymore).',
  INVALID: 'The throws could not be saved: the data is not valid.',
  UNKNOWN: 'Something went wrong with the training data.',
} as const

export type TrainingErrorCode = keyof typeof TRAINING_ERROR_MESSAGES

/** Az edzés hibája: kóddal és olvasható üzenettel. */
export class TrainingError extends Error {
  override readonly name = 'TrainingError'
  readonly code: TrainingErrorCode

  constructor(code: TrainingErrorCode, options: { cause?: unknown } = {}) {
    super(TRAINING_ERROR_MESSAGES[code], { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }

  /** Bármilyen elkapott hibából TrainingError (a szerverről csak az üzenet érkezik, ebből találja vissza a kódot). */
  static from(error: unknown): TrainingError {
    if (error instanceof TrainingError) return error
    const raw = error instanceof Error ? error.message : ''
    if (
      raw.includes(TRAINING_ERROR_MESSAGES.NOT_FOUND) ||
      raw.includes('NOT_FOUND')
    )
      return new TrainingError('NOT_FOUND', { cause: error })
    if (
      raw.includes(TRAINING_ERROR_MESSAGES.INVALID) ||
      raw.includes('INVALID')
    )
      return new TrainingError('INVALID', { cause: error })
    return new TrainingError('UNKNOWN', { cause: error })
  }
}
