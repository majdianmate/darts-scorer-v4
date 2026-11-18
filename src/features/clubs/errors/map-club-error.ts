import type { ClubErrorCode } from '../types/club.types'
import { ClubError } from './club-error'

// Az SQL függvények a hibakódot az üzenetben adják vissza (RAISE EXCEPTION 'FORBIDDEN').
const MESSAGES: Record<Exclude<ClubErrorCode, 'UNKNOWN'>, string> = {
  UNAUTHENTICATED: 'You need to sign in.',
  NOT_FOUND: 'That club, member or invite no longer exists.',
  FORBIDDEN: "You don't have permission to do that.",
  INVALID_NAME: 'Enter a valid name.',
  INVALID_COLOR: 'Pick a valid color.',
  INVALID_BANNER: 'The banner is not valid.',
  INVALID_ICON: 'The icon is not valid.',
  INVALID_ID: 'Something went wrong. Please try again.',
  INVALID_MEMBER: 'Squads can only include members of this club.',
  INVALID_CODE: "That join code doesn't exist.",
  INVALID_FILE: 'Please choose a JPG, PNG or WebP image under 5 MB.',
  CLUB_LIMIT: "You've reached the limit of 20 clubs.",
  LIMIT_REACHED: 'This club has reached its limit.',
  NOT_FRIENDS: 'You can only invite your friends.',
  CANNOT_INVITE: "You can't invite this player.",
  SELF: "You can't do that to yourself.",
  ALREADY_MEMBER: 'They are already in this club.',
  ALREADY_INVITED: 'They already have a pending invite.',
  NOT_ACCEPTED: "That invite hasn't been accepted yet. Withdraw it instead.",
  IS_GUEST: "Guests can't hold this role.",
  ALREADY_CAPTAIN: 'They are already a captain.',
  NOT_CAPTAIN: "They aren't a captain.",
  IS_LEADER: 'The leader must transfer leadership first.',
  NO_CHANGES: 'Nothing changed.',
  NAME_TAKEN: 'A guest with that name already exists in this club.',
  ALREADY_IN_SQUAD: 'They are already in this squad.',
  NOT_IN_SQUAD: "They aren't in this squad.",
  UPLOAD_FAILED: 'Could not upload the image. Please try again.',
}
const isCode = (m: string): m is keyof typeof MESSAGES => m in MESSAGES

export function mapClubError(error: { message: string }): ClubError {
  if (isCode(error.message)) return new ClubError(error.message, MESSAGES[error.message], { cause: error })
  return new ClubError('UNKNOWN', 'Something went wrong. Please try again.', { cause: error })
}

export function toClubError(error: unknown): ClubError {
  if (ClubError.is(error)) return error
  if (typeof error === 'object' && error !== null && typeof (error as { message?: unknown }).message === 'string')
    return mapClubError(error as { message: string })
  return new ClubError('UNKNOWN', 'Something went wrong. Please try again.', { cause: error })
}
