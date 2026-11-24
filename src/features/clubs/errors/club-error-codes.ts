/**
 * A hibakódok és az olvasható üzeneteik: EGYETLEN forrás.
 * A kódok listája az objektum kulcsaiból jön, ezért új kódot csak ide kell felvenni.
 */
export const CLUB_ERROR_MESSAGES = {
  UNAUTHENTICATED: 'You need to sign in.',
  NOT_FOUND: 'That club, member or invite no longer exists.',
  FORBIDDEN: "You don't have permission to do that.",
  SELF: "You can't do that to yourself.",
  CANNOT_INVITE: "You can't invite this player.",
  ALREADY_MEMBER: 'They are already in this club.',
  ALREADY_INVITED: 'They already have a pending invite.',
  NOT_ACCEPTED: "That invite hasn't been accepted yet. Withdraw it instead.",
  IS_GUEST: "Guests can't hold this role.",
  IS_LEADER: 'The leader must transfer leadership first.',
  ALREADY_CAPTAIN: 'They are already a captain.',
  NOT_CAPTAIN: "They aren't a captain.",
  NO_CHANGES: 'Nothing changed.',
  NAME_TAKEN: 'A guest with that name already exists in this club.',
  ALREADY_IN_SQUAD: 'They are already in this squad.',
  NOT_IN_SQUAD: "They aren't in this squad.",
  INVALID_NAME: 'Enter a valid name.',
  INVALID_COLOR: 'Pick a valid color.',
  INVALID_BANNER: 'The banner is not valid.',
  INVALID_ICON: 'The icon is not valid.',
  INVALID_ID: 'Something went wrong. Please try again.',
  INVALID_MEMBER: 'Squads can only include members of this club.',
  INVALID_CODE: "That join code doesn't exist.",
  INVALID_FILE: 'Please choose a JPG, PNG or WebP image under 5 MB.',
  UPLOAD_FAILED: 'Could not upload the image. Please try again.',
  INVALID_MATCH: 'The match setup is not valid.',
  DUPLICATE_PLAYER: 'A player can only be on one team.',
  NOT_FRIENDS: 'You can only add your friends to a match.',
  MATCH_LOCKED: 'This can no longer be changed in this match.',
  UNKNOWN: 'Something went wrong. Please try again.',
} as const

export type ClubErrorCode = keyof typeof CLUB_ERROR_MESSAGES

export const isClubErrorCode = (value: string): value is ClubErrorCode =>
  Object.hasOwn(CLUB_ERROR_MESSAGES, value)