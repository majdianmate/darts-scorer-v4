import type { Inventory } from '../services/get-inventory.service'

/** Az ELO Shield tétel azonosítója a katalógusban (`lib/items.ts`). */
export const ELO_SHIELD_ID = 'elo-shield'

/** Hány ELO Shieldje van a felhasználónak (a készletéből). */
export const shieldCount = (inv: Pick<Inventory, 'owned'> | undefined): number => inv?.owned.find((o) => o.itemId === ELO_SHIELD_ID)?.qty ?? 0
