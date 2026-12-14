/** A Darts Pass hibakódjai és az olvasható üzenetük. */
export const PASS_ERROR_MESSAGES = {
  UNKNOWN_PASS: 'That pass does not exist.',
  NO_REWARD: 'There is no reward on that level.',
  LEVEL_NOT_REACHED: 'You have not reached that level yet.',
  PREMIUM_REQUIRED: 'This reward needs the premium pass.',
  ALREADY_CLAIMED: 'You already claimed that reward.',
  PASS_ENDED: 'This pass has ended: no more XP or premium, you can still claim what you earned.',
  NO_PREMIUM: 'This pass has no premium track.',
  NO_BOOST: 'You have no XP Boost to activate.',
  ALREADY_PREMIUM: 'You already have the premium pass.',
  INSUFFICIENT: 'Not enough Wolfram for that.',
  CHOICE_REQUIRED: 'Pick one of the options first.',
  NOT_AVAILABLE_YET: 'This reward is not available yet.',
  USER_NOT_FOUND: 'Your profile could not be found.',
  UNKNOWN: 'Something went wrong with the pass.',
} as const

export type PassErrorCode = keyof typeof PASS_ERROR_MESSAGES

export const isPassErrorCode = (value: string): value is PassErrorCode => value in PASS_ERROR_MESSAGES