import type { ShopItem } from '../lib/types'
import { ItemCard } from './item-card'

interface Props {
  item: ShopItem
  equipped: boolean
  pending: boolean
  onEquip: () => void
  onUnequip: () => void
  index?: number
}

/** Inventory kártya: EQUIP, vagy ha fel van véve, EQUIPPED + UNEQUIP (kiemelt kerettel). */
export function InventoryItemCard({ item, equipped, pending, onEquip, onUnequip, index }: Props) {
  return (
    <ItemCard item={item} highlight={equipped} index={index}>
      {equipped ? (
        <div className="flex gap-2">
          <button type="button" disabled className="mt-box-sm flex-1 bg-warning px-3 py-3 text-sm font-black uppercase text-[#1F2937]">Equipped</button>
          <button type="button" disabled={pending} onClick={onUnequip} className="mt-box-sm mt-press flex-1 bg-card px-3 py-3 text-sm font-black uppercase text-foreground">Unequip</button>
        </div>
      ) : (
        <button type="button" disabled={pending} onClick={onEquip} className="mt-box-sm mt-press w-full bg-primary px-4 py-3 text-sm font-black uppercase text-primary-foreground">Equip</button>
      )}
    </ItemCard>
  )
}
