import type { FriendErrorCode } from '../types/friend.types'

export class FriendError extends Error {
  override readonly name = 'FriendError'
  readonly code: FriendErrorCode
  constructor(code: FriendErrorCode, message: string, options: { cause?: unknown } = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
  }
  static is(error: unknown): error is FriendError { return error instanceof FriendError }
}
