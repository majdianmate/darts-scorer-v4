// features/auth/lib/with-auth-error.ts
import { toAuthError } from '../../../lib/errors'

export const withAuthError =
  <A extends unknown[], R>(fn: (...args: A) => Promise<R>) =>
  async (...args: A): Promise<R> => {
    try {
      return await fn(...args)
    } catch (e) {
      throw toAuthError(e)
    }
  }