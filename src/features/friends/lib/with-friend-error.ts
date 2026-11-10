import { toFriendError } from '../errors'

export const withFriendError =
  <A extends unknown[], R>(fn: (...args: A) => Promise<R>) =>
  async (...args: A): Promise<R> => {
    try { return await fn(...args) } catch (e) { throw toFriendError(e) }
  }
