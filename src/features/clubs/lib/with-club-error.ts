import { toClubError } from '../errors'

export const withClubError =
  <A extends unknown[], R>(fn: (...args: A) => Promise<R>) =>
  async (...args: A): Promise<R> => {
    try { return await fn(...args) } catch (e) { throw toClubError(e) }
  }
