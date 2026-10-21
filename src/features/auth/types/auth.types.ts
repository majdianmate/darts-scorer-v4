// features/auth/types/user.types.ts
import type { User } from '#/generated/prisma/client'

/** A Prisma User modell, minden mezőjével. Séma-bővítésnél automatikusan frissül. */
export type UserType = User

export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'NOT_VERIFIED'
  | 'USERNAME_TAKEN'
  | 'EMAIL_TAKEN'
  | 'WEAK_PASSWORD'
  | 'RATE_LIMIT'
  | 'ACCOUNT_CREATION_FAILED'
  | 'UNKNOWN'
  | 'UNAUTHENTICATED'
  | 'SAME_PASSWORD'
  | 'INVALID_FILE'
  | 'UPLOAD_FAILED'
  | 'FORBIDDEN'
  | 'DELETE_FAILED'
