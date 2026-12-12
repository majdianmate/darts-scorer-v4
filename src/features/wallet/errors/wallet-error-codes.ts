/** A Wolfram-pénztárca hibakódjai és az olvasható üzenetük. */
export const WALLET_ERROR_MESSAGES = {
    USER_NOT_FOUND: 'Your profile could not be found.',
    ALREADY_CLAIMED: 'You already claimed today’s reward. Come back tomorrow!',
    INSUFFICIENT: 'Not enough Wolfram for that.',
    UNKNOWN: 'Something went wrong with your wallet.',
  } as const
  
  export type WalletErrorCode = keyof typeof WALLET_ERROR_MESSAGES
  
  export const isWalletErrorCode = (value: string): value is WalletErrorCode => value in WALLET_ERROR_MESSAGES