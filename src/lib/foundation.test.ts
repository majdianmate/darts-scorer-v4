import { describe, expect, it } from 'vitest'
import { AppError } from '#/lib/errors/app-error'
import { cn } from '#/lib/utils'

describe('foundation', () => {
  it('AppError: a code megegyezik az üzenettel, és felismerhető', () => {
    const e = new AppError('UNAUTHENTICATED')
    expect(e.message).toBe('UNAUTHENTICATED')
    expect(e.code).toBe('UNAUTHENTICATED')
    expect(AppError.is(e)).toBe(true)
    expect(AppError.is(new Error('x'))).toBe(false)
  })

  it('cn: összefűzi az osztályokat, a Tailwind-ütközést feloldja', () => {
    expect(cn('p-2', false, 'p-4')).toBe('p-4')
  })
})