/** A shop hibakódjai és az olvasható üzenetük. */
export const SHOP_ERROR_MESSAGES = {
  UNKNOWN_ITEM: 'That item does not exist.',
  ALREADY_OWNED: 'You already own that.',
  NOT_OWNED: 'You do not own that item.',
  NOT_FOR_SALE: 'That item can only be earned from a pass.',
  WRONG_SLOT: 'That item does not fit this slot.',
  NOT_EQUIPPABLE: 'That item cannot be equipped.',
  INSUFFICIENT: 'Not enough Wolfram for that.',
  USER_NOT_FOUND: 'Your profile could not be found.',
  UNKNOWN: 'Something went wrong in the shop.',
} as const

export type ShopErrorCode = keyof typeof SHOP_ERROR_MESSAGES

export const isShopErrorCode = (value: string): value is ShopErrorCode => value in SHOP_ERROR_MESSAGES