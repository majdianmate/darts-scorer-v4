import type { FriendErrorCode } from '../types/friend.types'
import { FriendError } from './friend-error'

// Az SQL függvények a hibakódot az üzenetben adják vissza (RAISE EXCEPTION 'ALREADY_SENT').
const MESSAGES: Record<Exclude<FriendErrorCode, 'UNKNOWN'>, string> = {
  SELF: "You can't send a request to yourself.",
  NOT_FOUND: 'That request no longer exists.',
  ALREADY_SENT: 'You already sent a request to this user.',
  ALREADY_RECEIVED: 'This user already sent you a request. Check your requests.',
  ALREADY_FRIENDS: 'You are already friends.',
  BLOCKED_BY_YOU: 'You blocked this user. Unblock them first.',
  CANNOT_SEND: "You can't send a request to this user.",
  UNAUTHENTICATED: 'You need to sign in.',
}
const isCode = (m: string): m is keyof typeof MESSAGES => m in MESSAGES

export function mapFriendError(error: { message: string }): FriendError {
  if (isCode(error.message)) return new FriendError(error.message, MESSAGES[error.message], { cause: error })
  return new FriendError('UNKNOWN', 'Something went wrong. Please try again.', { cause: error })
}

export function toFriendError(error: unknown): FriendError {
  if (FriendError.is(error)) return error
  if (typeof error === 'object' && error !== null && typeof (error as { message?: unknown }).message === 'string')
    return mapFriendError(error as { message: string })
  return new FriendError('UNKNOWN', 'Something went wrong. Please try again.', { cause: error })
}
