import { Prisma } from '#/generated/prisma/client'
import { ClubError } from '../errors/club-error'
import type { ClubErrorCode } from '../errors/club-error-codes'

/**
 * Ha két kérés egyszerre fut, és az adatbázis egyedi indexe elbuktatja a másodikat (P2002),
 * a hiba a megadott hibakód lesz (pl. NAME_TAKEN), nem általános hiba.
 */
export async function uniqueOr<T>(code: ClubErrorCode, query: PromiseLike<T>): Promise<T> {
  try {
    return await query
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new ClubError(code)
    throw error
  }
}