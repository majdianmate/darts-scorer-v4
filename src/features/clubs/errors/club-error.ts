import type { ClubErrorCode } from '../types/club.types'

export class ClubError extends Error {
  override readonly name = 'ClubError'
  readonly code: ClubErrorCode
  constructor(code: ClubErrorCode, message: string, options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }
  static is(error: unknown): error is ClubError { return error instanceof ClubError }
}
