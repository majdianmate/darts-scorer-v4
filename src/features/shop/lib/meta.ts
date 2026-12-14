import { ITEM_TYPES, KINDS, type ItemType, type Slot } from './kinds'
import type { Rarity } from './types'

/** A típusok felirata (a `kinds/` fájlokból): `label` többes szám (szűrő, fejléc), `singular` egyes szám. */
export const TYPE_META = Object.fromEntries(KINDS.map((k) => [k.type, { label: k.label, singular: k.singular }])) as Record<ItemType, { label: string; singular: string }>

/** A típusok sorrendje a szűrősávban és a kategóriákban: a `KINDS` sorrendje. */
export const TYPE_ORDER: ItemType[] = [...ITEM_TYPES]

/** Egy slot felirata (inventory, settings). */
export const SLOT_LABEL = Object.fromEntries(KINDS.filter((k) => k.equippable).map((k) => [k.type, k.singular])) as Record<Slot, string>

/** A ritkaság megjelenése: címke és a kártya tetején lévő csík. */
export const RARITY_META: Record<Rarity, { label: string; stripe: string; tag: string }> = {
  COMMON: { label: 'Common', stripe: '#9CA3AF', tag: 'bg-[#9CA3AF] text-[#1F2937]' },
  RARE: { label: 'Rare', stripe: '#3B82F6', tag: 'bg-[#3B82F6] text-white' },
  EPIC: { label: 'Epic', stripe: 'linear-gradient(90deg, #8B5CF6, #F472B6)', tag: 'bg-[#8B5CF6] text-white' },
  LEGENDARY: { label: 'Legendary', stripe: 'linear-gradient(90deg, #F59E0B, #FDE68A)', tag: 'bg-[#F59E0B] text-[#1F2937]' },
  MYTHIC: { label: 'Mythic', stripe: 'linear-gradient(90deg, #7F1226, #E11D48, #FB923C)', tag: 'bg-[#E11D48] text-white' },
}