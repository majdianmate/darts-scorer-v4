import { getItem, rarityRank } from './catalog'
import type { ItemType, Rarity, ShopItem } from './types'
import { ITEMS } from './items'

export type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'rarity'
export const SORTS: { key: SortKey; label: string }[] = [
  { key: 'newest', label: 'Newest' },
  { key: 'price-asc', label: 'Price low to high' },
  { key: 'price-desc', label: 'Price high to low' },
  { key: 'rarity', label: 'Rarity' },
]

export interface ItemFilter {
  types: ItemType[]
  rarity: Rarity | 'ALL'
  search: string
  sort: SortKey
}

export const EMPTY_FILTER: ItemFilter = { types: [], rarity: 'ALL', search: '', sort: 'newest' }

/** A katalógus sorrendje az "újdonság": a lista végén lévő tétel a legújabb. */
const order = new Map(ITEMS.map((i, k) => [i.id, k]))

/** A szűrés és rendezés a shopban és az inventoryban is ugyanez. */
export function applyFilter(items: ShopItem[], f: ItemFilter): ShopItem[] {
  const q = f.search.trim().toLowerCase()
  const out = items.filter(
    (i) => (f.types.length === 0 || f.types.includes(i.type)) && (f.rarity === 'ALL' || i.rarity === f.rarity) && (!q || i.name.toLowerCase().includes(q)),
  )
  const cmp: Record<SortKey, (a: ShopItem, b: ShopItem) => number> = {
    newest: (a, b) => (order.get(b.id) ?? 0) - (order.get(a.id) ?? 0),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rarity: (a, b) => rarityRank(b.rarity) - rarityRank(a.rarity) || b.price - a.price,
  }
  return out.sort(cmp[f.sort])
}

/** A birtokolt id-kből tételek (az ismeretlen, katalógusból kikerült id-t kihagyja). */
export const itemsOf = (ids: string[]): ShopItem[] => ids.map((id) => getItem(id)).filter((i): i is ShopItem => !!i)