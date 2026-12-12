/**
 * A meccs hibakódjai és az olvasható üzeneteik: EGYETLEN forrás.
 * A kódok listája az objektum kulcsaiból jön, ezért új kódot csak ide kell felvenni.
 * Az üzeneteknek egyedinek kell lenniük: a kliens az üzenetből is vissza tudja találni a kódot (`MatchError.from`).
 * Az UNAUTHENTICATED és a FORBIDDEN szövege egyezik a közös `authed` middleware hibáival, így azok is felismerhetők.
 */
export const MATCH_ERROR_MESSAGES = {
  UNAUTHENTICATED: 'You need to sign in.',
  FORBIDDEN: "You don't have permission to do that.",
  NOT_FOUND: 'That match no longer exists.',
  NOT_CLUB_MEMBER: "You're not a member of that club.",
  INVALID_MATCH: 'The match setup is not valid.',
  MODE_UNAVAILABLE: 'This game mode is not available yet.',
  INVALID_PLAYER: "One of the players can't play in this match.",
  DUPLICATE_PLAYER: 'A player can only be on one team.',
  NOT_FRIENDS: 'You can only add your friends to a match.',
  MATCH_LOCKED: 'This can no longer be changed in this match.',
  INVALID_VISIT: 'That visit is not valid.',
  OUT_OF_SYNC: 'The match changed in the meantime. The latest state is loaded.',
  NO_STARTER: 'Pick which team throws first.',
  NO_SHIELD: 'You need an ELO Shield and a place in the match to use it.',
  NOTHING_TO_UNDO: 'There is nothing to undo.',
  UNKNOWN: 'Something went wrong. Please try again.',
  NOT_RANKED: "This match isn't ranked (it needs registered players on two teams), so a Shield would be wasted.",
} as const

export type MatchErrorCode = keyof typeof MATCH_ERROR_MESSAGES

export const isMatchErrorCode = (value: string): value is MatchErrorCode => Object.hasOwn(MATCH_ERROR_MESSAGES, value)