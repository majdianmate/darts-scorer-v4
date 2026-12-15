/** A fogadások hibakódjai és az olvasható üzenetük. */
export const BET_ERROR_MESSAGES = {
    NOT_FOUND: 'This bet or match could not be found.',
    CLOSED: 'Betting is closed — it ends 3 minutes after the first dart.',
    NOT_ELIGIBLE: 'You can’t bet on this match.',
    OWN_MATCH: 'You can’t bet on a match you are part of.',
    STAKE_RANGE: 'The stake must be between 10 and 500 Wolfram.',
    STAKE_TOO_HIGH: 'You can stake at most half of your balance.',
    ALREADY_JOINED: 'You already joined this bet.',
    ALREADY_EXISTS: 'There is already an open bet on this team — join it instead.',
    INSUFFICIENT: 'Not enough Wolfram for that.',
    UNKNOWN: 'Something went wrong with the bet.',
    NOT_OFFERED: 'This bet is not offered for this match.',
    INVALID_CLAIM: 'This claim is not valid for the selected subject.',
  } as const
  
  export type BetErrorCode = keyof typeof BET_ERROR_MESSAGES
  
  export const isBetErrorCode = (value: string): value is BetErrorCode => value in BET_ERROR_MESSAGES