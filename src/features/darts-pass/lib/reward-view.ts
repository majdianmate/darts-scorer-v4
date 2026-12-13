import { getItem } from '#/features/shop/lib/catalog'
import type { Rarity, ShopItem } from '#/features/shop/lib/types'
import type { PassReward } from './types'

/** A jutalom ritkasága a megjelenéshez: a shop ritkaságai + a Mythic (csak a passból). */
export type RewardRarity = Rarity | 'MYTHIC'

export interface RewardView {
  /** Rövid név a kártyán. */
  title: string
  /** Típus-felirat (Wolfram, Avatar frame ...). */
  sub: string
  rarity: RewardRarity | null
  /** Shop tétel, ha van (az előnézethez). */
  item?: ShopItem
  wolfram?: number
  /** A választható tételek (choice). */
  options?: ShopItem[]
  /** Még nem vehető át. */
  soon?: boolean
}

const TYPE_LABEL: Record<string, string> = { tag: 'Tag', frame: 'Avatar frame', scoreFx: 'Score display', victoryFx: 'Win animation', theme: 'Theme', entrance: 'Entrance animation', flight: 'Flight', throwSound: 'Throw sound', shield: 'Consumable', boost: 'Consumable' }

/** A jutalom szövege és ritkasága a megjelenítéshez (a shop katalógusából). */
export function viewReward(reward: PassReward): RewardView {
  switch (reward.kind) {
    case 'wolfram':
      return { title: `${reward.amount.toLocaleString('en-US')} Wolfram`, sub: 'Wolfram', rarity: null, wolfram: reward.amount }
    case 'item': {
      const item = getItem(reward.itemId)
      const qty = reward.qty && reward.qty > 1 ? ` ×${reward.qty}` : ''
      return { title: `${item?.name ?? reward.itemId}${qty}`, sub: TYPE_LABEL[item?.type ?? ''] ?? item?.type ?? 'Item', rarity: item?.rarity ?? null, item }
    }
    case 'choice': {
      const options = reward.options.map((id) => getItem(id)).filter((i): i is ShopItem => !!i)
      return { title: 'Legendary of your choice', sub: `Pick 1 of ${options.length}`, rarity: 'LEGENDARY', options }
    }
    case 'soon':
      return { title: reward.label, sub: TYPE_LABEL[reward.type] ?? reward.type, rarity: reward.mythic ? 'MYTHIC' : null, soon: true }
  }
}