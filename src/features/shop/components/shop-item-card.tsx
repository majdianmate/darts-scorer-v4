import { Check } from 'lucide-react'
import type { ShopItem } from '../lib/types'
import { ItemCard } from './item-card'
import { Price } from './price'

interface Props {
  item: ShopItem
  /** Hány darabja van (0 = nincs). */
  qty: number
  balance: number
  onBuy: () => void
  index?: number
}

/** Shop kártya: ár és a gomb (BUY / NOT ENOUGH W −x / OWNED); a halmozható tételnél a darabszám és mindig megvehető. */
export function ShopItemCard({ item, qty, balance, onBuy, index }: Props) {
  const owned = qty > 0 && !item.stackable
  const missing = item.price - balance
  return (
    <ItemCard item={item} index={index}>
      <div className="flex items-center justify-between gap-2">
        <Price amount={item.price} />
        {item.stackable && <span className="font-mono text-[11px] font-black uppercase text-muted-foreground">×{qty} owned</span>}
      </div>
      {owned ? (
        <button type="button" disabled className="mt-box-sm flex w-full items-center justify-center gap-2 bg-muted px-4 py-3 text-sm font-black uppercase text-foreground opacity-80">
          <Check className="size-4" strokeWidth={3} /> Owned
        </button>
      ) : missing > 0 ? (
        <button type="button" disabled className="mt-box-sm mt-hatch w-full bg-muted px-4 py-3 text-sm font-black uppercase text-foreground opacity-70">
          Not enough W −{missing.toLocaleString('en-US')}
        </button>
      ) : (
        <button type="button" onClick={onBuy} className="mt-box-sm mt-press w-full bg-warning px-4 py-3 text-sm font-black uppercase text-[#1F2937]">Buy</button>
      )}
    </ItemCard>
  )
}
