import type { ItemType, Rarity } from './types'

/** A típusok felirata és sorrendje a szűrősávban. */
export const TYPE_META: Record<ItemType, { label: string }> = {
  frame: { label: 'Avatar frames' },
  tag: { label: 'Name tags' },
  flight: { label: 'Dart flights' },
  scoreFx: { label: 'Score effects' },
  victoryFx: { label: 'Victory effects' },
  throwSound: { label: 'Throw sounds' },
  theme: { label: 'Themes' },
  shield: { label: 'Shields' },
}
export const TYPE_ORDER: ItemType[] = ['frame', 'tag', 'flight', 'scoreFx', 'victoryFx', 'throwSound', 'theme', 'shield']

/** Egy slot felirata (inventory, settings). */
export const SLOT_LABEL = {
  frame: 'Frame',
  tag: 'Tag',
  flight: 'Flight',
  scoreFx: 'Score effect',
  victoryFx: 'Victory effect',
  throwSound: 'Throw sound',
  theme: 'Theme',
} as const

/** A ritkaság megjelenése: címke és a kártya tetején lévő csík. */
export const RARITY_META: Record<Rarity, { label: string; stripe: string; tag: string }> = {
  COMMON: { label: 'Common', stripe: '#9CA3AF', tag: 'bg-[#9CA3AF] text-[#1F2937]' },
  RARE: { label: 'Rare', stripe: '#3B82F6', tag: 'bg-[#3B82F6] text-white' },
  EPIC: { label: 'Epic', stripe: 'linear-gradient(90deg, #8B5CF6, #F472B6)', tag: 'bg-[#8B5CF6] text-white' },
  LEGENDARY: { label: 'Legendary', stripe: 'linear-gradient(90deg, #F59E0B, #FDE68A)', tag: 'bg-[#F59E0B] text-[#1F2937]' },
}
