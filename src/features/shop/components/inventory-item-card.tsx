import { useEffect, useRef } from 'react'
import { motion, useAnimate } from 'motion/react'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import type { ShopItem } from '../lib/types'
import { ItemCard } from './item-card'

interface Props {
  item: ShopItem
  equipped: boolean
  pending: boolean
  onEquip: () => void
  onUnequip: () => void
  index?: number
  isNew?: boolean
}

/** Inventory kártya: EQUIP, vagy ha fel van véve, EQUIPPED + UNEQUIP (kiemelt kerettel). */
export function InventoryItemCard({ item, equipped, pending, onEquip, onUnequip, index, isNew }: Props) {
  const reduce = useReduceMotion()
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const prev = useRef(equipped)
  // felvételkor a kártya "felugrik", levételkor leül
  useEffect(() => {
    if (prev.current === equipped) return
    prev.current = equipped
    if (reduce) return
    void animate(scope.current, equipped ? { y: [0, -18, 0], scale: [1, 1.04, 1] } : { y: [0, 4, 0], scale: [1, 0.97, 1] }, { duration: 0.5, ease: 'easeOut' })
  }, [equipped, reduce, animate, scope])
  return (
    <div ref={scope}>
    <ItemCard item={item} highlight={equipped} index={index} isNew={isNew}>
      {equipped ? (
        <div className="flex gap-2">
          <motion.button type="button" disabled initial={reduce ? false : { scale: 0.8 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }} className="mt-box-sm flex-1 bg-warning px-3 py-3 text-sm font-black uppercase text-[#1F2937]">Equipped</motion.button>
          <button type="button" disabled={pending} onClick={onUnequip} className="mt-box-sm mt-press flex-1 bg-card px-3 py-3 text-sm font-black uppercase text-foreground">Unequip</button>
        </div>
      ) : (
        <button type="button" disabled={pending} onClick={onEquip} className="mt-box-sm mt-press w-full bg-primary px-4 py-3 text-sm font-black uppercase text-primary-foreground">Equip</button>
      )}
    </ItemCard>
    </div>
  )
}
