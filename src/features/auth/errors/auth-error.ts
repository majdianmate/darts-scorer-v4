// features/auth/errors/auth-error.ts

import type { AuthErrorCode } from "../types/auth.types"

export type AuthErrorField = 'username' | 'email'

export interface AuthErrorOptions {
  field?: AuthErrorField   // melyik form mezőhöz tartozik
  email?: string           // feloldott email (Resend gombhoz)
  cause?: unknown          // az eredeti hiba
}

export class AuthError extends Error {
  override readonly name = 'AuthError'
  readonly code: AuthErrorCode
  readonly field?: AuthErrorField
  readonly email?: string

  constructor(code: AuthErrorCode, message: string, options: AuthErrorOptions = {}) {
    super(message, { cause: options.cause })
    Object.setPrototypeOf(this, new.target.prototype)
    this.code = code
    this.field = options.field
    this.email = options.email

    const E = Error as typeof Error & {
      captureStackTrace?: (target: object, ctor?: Function) => void
    }
    E.captureStackTrace?.(this, new.target)
  }

  static is(error: unknown): error is AuthError {
    return error instanceof AuthError
  }

  toJSON() {
    return { name: this.name, code: this.code, message: this.message, field: this.field, email: this.email }
  }
}