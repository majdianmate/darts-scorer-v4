/** A kártyák hibakódjai és az olvasható üzenetük. */
export const CARD_ERROR_MESSAGES = {
    NOTHING_TO_CONVERT: 'You have no spare copies to convert.',
    USER_NOT_FOUND: 'Your profile could not be found.',
    UNKNOWN: 'Something went wrong with your cards.',
  } as const
  
  export type CardErrorCode = keyof typeof CARD_ERROR_MESSAGES
  
  export const isCardErrorCode = (value: string): value is CardErrorCode => value in CARD_ERROR_MESSAGES