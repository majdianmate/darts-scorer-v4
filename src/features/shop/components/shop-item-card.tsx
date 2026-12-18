import { Check } from 'lucide-react'
import { motion, useAnimate } from 'motion/react'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import { signalPoor } from '../lib/poor-signal'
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
  const reduce = useReduceMotion()
  const [scope, animate] = useAnimate<HTMLButtonElement>()
  const poorClick = () => {
    signalPoor()
    if (!reduce) void animate(scope.current, { x: [0, -9, 9, -7, 7, -3, 0] }, { duration: 0.45 })
  }
  return (
    <ItemCard item={item} index={index}>
      <div className="flex items-center justify-between gap-2">
        <Price amount={item.price} />
        {item.stackable && <span className="font-mono text-[11px] font-black uppercase text-muted-foreground">×{qty} owned</span>}
      </div>
      {owned ? (
        <div className="relative">
          <button type="button" disabled className="mt-box-sm flex w-full items-center justify-center gap-2 bg-muted px-4 py-3 text-sm font-black uppercase text-foreground opacity-80">
            <Check className="size-4" strokeWidth={3} /> Owned
          </button>
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 right-2 border-[3px] border-[#EF4444] bg-card/90 px-2 py-0.5 font-mono text-sm font-black uppercase tracking-widest text-[#EF4444]"
            initial={reduce ? false : { scale: 3, opacity: 0, rotate: -30 }}
            animate={{ scale: 1, opacity: 1, rotate: -12 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
          >
            Owned
          </motion.span>
        </div>
      ) : missing > 0 ? (
        <button ref={scope} type="button" onClick={poorClick} className="mt-box-sm mt-hatch w-full cursor-pointer bg-muted px-4 py-3 text-sm font-black uppercase text-foreground opacity-80">
          Not enough W −{missing.toLocaleString('en-US')}
        </button>
      ) : (
        <button type="button" onClick={onBuy} className="mt-box-sm mt-press w-full bg-warning px-4 py-3 text-sm font-black uppercase text-[#1F2937]">Buy</button>
      )}
    </ItemCard>
  )
}
