import { BUNDLES, ITEMS } from './items'
import { kindOf, SLOTS } from './kinds'
import { RARITIES, type Bundle, type Equipped, type ItemType, type Rarity, type ShopItem, type Slot } from './types'

/** A bundle kedvezménye: a tételek összárának ennyi százaléka a bundle ára. */
export const BUNDLE_PRICE_PERCENT = 80

const byId = new Map(ITEMS.map((i) => [i.id, i]))
const bundleById = new Map(BUNDLES.map((b) => [b.id, b]))

export const getItem = (id: string): ShopItem | undefined => byId.get(id)
export const getBundle = (id: string): Bundle | undefined => bundleById.get(id)

/** A tétel slotja; a nem felvehető típusnak (fogyóeszköz, pl. shield) nincs. */
export const slotOf = (type: ItemType): Slot | null => (kindOf(type).equippable ? (type as Slot) : null)

export const bundleItems = (b: Bundle): ShopItem[] => b.itemIds.map((id) => byId.get(id)).filter((i): i is ShopItem => !!i)
export const bundleFullPrice = (b: Bundle): number => bundleItems(b).reduce((sum, i) => sum + i.price, 0)
export const bundlePrice = (b: Bundle): number => Math.round((bundleFullPrice(b) * BUNDLE_PRICE_PERCENT) / 100)

/** A ritkaság sorrendje rendezéshez (Common = 0). */
export const rarityRank = (r: Rarity): number => RARITIES.indexOf(r)

/**
 * A `users.equipped` jsonb olvasása: csak ismert slot + ismert, a slotba illő item marad (a katalógusból kikerült
 * vagy elírt érték nem tör el semmit).
 */
export function parseEquipped(raw: unknown): Equipped {
  const out: Equipped = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (const slot of SLOTS) {
    const id = (raw as Record<string, unknown>)[slot]
    if (typeof id !== 'string') continue
    const item = byId.get(id)
    if (item && slotOf(item.type) === slot) out[slot] = id
  }
  return out
}
