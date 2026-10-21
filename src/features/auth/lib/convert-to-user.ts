// features/auth/lib/to-user.ts
import type { UserType } from '../types/auth.types'

const toCamel = (s: string) => s.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())

/**
 * DB sor (snake_case, string dátumok) -> UserType (camelCase, Date).
 * Általános: új oszlopnál nem kell módosítani.
 * Konvenció: a `...At` végű mezők dátumok (createdAt, updatedAt, deletedAt...).
 */
export function toUser(row: Record<string, unknown>): UserType {
  const out: Record<string, unknown> = {}
  for (const [column, value] of Object.entries(row)) {
    const key = toCamel(column)
    out[key] = key.endsWith('At') && typeof value === 'string' ? new Date(value) : value
  }
  return out as UserType
}