export const shopKeys = {
  all: ['shop'] as const,
  inventory: ['shop', 'inventory'] as const,
  /** Egy játékos felvett kozmetikumai (keret, címke) a többi játékos számára is látszanak. */
  cosmetics: (userId: string) => ['shop', 'cosmetics', userId] as const,
}
