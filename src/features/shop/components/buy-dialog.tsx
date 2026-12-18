import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { motion } from 'motion/react'
import { CountUp } from '#/components/fx/count-up'
import { FlyBurst } from '#/components/fx/fly-burst'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import { Spark } from '#/components/fx/sparks'
import { Dialog } from '#/features/match/components/dialog'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { formatWolfram } from '#/features/wallet/lib/kinds'
import { bundleItems, slotOf } from '../lib/catalog'
import type { Bundle, ShopItem } from '../lib/types'
import { ItemPreview, MiniThumb } from './item-art'
import { Price } from './price'

const RARITY_SPARK: Record<ShopItem['rarity'], string[]> = {
  COMMON: ['#9CA3AF', '#E5E7EB'],
  RARE: ['#3B82F6', '#93C5FD'],
  EPIC: ['#8B5CF6', '#F472B6'],
  LEGENDARY: ['#F59E0B', '#FDE68A'],
  MYTHIC: ['#E11D48', '#FB923C', '#FDE68A'],
}
const SPARK_COUNT: Record<ShopItem['rarity'], number> = { COMMON: 8, RARE: 12, EPIC: 16, LEGENDARY: 22, MYTHIC: 28 }
const INVENTORY = ['/inventory', '/shop'] as const

export type BuyTarget = { kind: 'item'; item: ShopItem } | { kind: 'bundle'; bundle: Bundle; price: number }

interface Props {
  target: BuyTarget
  /** Az egyenleg a megerősítő megnyitásakor (a vásárlás utáni frissítés nem írja át). */
  balanceBefore: number
  pending: boolean
  /** A vásárlás sikerült: a megerősítő helyett az "Equip now" jelenik meg. */
  done: boolean
  onConfirm: () => void
  onEquip?: () => void
  onClose: () => void
}

/** Vásárlás megerősítése: előnézet, ár és az egyenleg előtte / utána. Siker után "Equip now" (ha a tétel felvehető). */
export function BuyDialog({ target, balanceBefore, pending, done, onConfirm, onEquip, onClose }: Props) {
  const price = target.kind === 'item' ? target.item.price : target.price
  const title = target.kind === 'item' ? target.item.name : target.bundle.name
  const equippable = target.kind === 'item' && slotOf(target.item.type) !== null
  const after = balanceBefore - price
  const reduce = useReduceMotion()
  const box = useRef<HTMLDivElement>(null)
  const [from, setFrom] = useState<DOMRect | null>(null)
  const rarity = target.kind === 'item' ? target.item.rarity : 'EPIC'
  const colors = RARITY_SPARK[rarity]
  const list = target.kind === 'item' ? [target.item] : bundleItems(target.bundle)

  // a siker után (a szerver válasza után) kis szünettel az érmék a Walletbe, a tétel(ek) az Inventoryba repülnek
  useEffect(() => {
    if (!done) return
    const id = window.setTimeout(() => setFrom(box.current?.getBoundingClientRect() ?? null), reduce ? 200 : 1100)
    return () => window.clearTimeout(id)
  }, [done, reduce])

  return (
    <Dialog title={done ? 'Unlocked!' : 'Confirm purchase'} onClose={onClose} tone="bg-warning text-[#1F2937]">
      <div className="space-y-5 p-5">
        <div ref={box} className="relative">
          <div className="mt-dots relative grid min-h-32 place-items-center overflow-hidden border-[3px] border-[var(--mt-ink)] p-4">
            {done && !reduce && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-white" initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} transition={{ duration: 0.5 }} />}
            {target.kind === 'item' ? (
              <motion.div animate={done && !reduce ? { scale: [1, 1.35, 0.92, 1.08, 1], rotate: [0, -8, 6, -2, 0], y: [0, -26, 0] } : { scale: 1 }} transition={{ duration: 0.7, ease: 'easeOut' }}>
                <ItemPreview item={target.item} />
              </motion.div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-4">
                {list.map((i, k) => (
                  <motion.div key={i.id} className="scale-75" animate={done && !reduce ? { y: [0, -24, 0], scale: [0.75, 0.95, 0.75] } : undefined} transition={{ duration: 0.5, delay: k * 0.12 }}>
                    <ItemPreview item={i} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
          {done && !reduce && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {Array.from({ length: SPARK_COUNT[rarity] }, (_, i) => (
                <Spark key={i} i={i} k={7} color={colors[i % colors.length] ?? '#FACC15'} reach={[60, 150]} delay={0.05 + (i % 6) * 0.03} dur={0.9} size={[8, 18]} />
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-3">
          <h3 className="cl-display text-2xl uppercase">{title}</h3>
          <Price amount={price} />
        </div>
        <dl className="mt-box-sm grid grid-cols-2 gap-y-1 bg-muted/40 p-3 font-mono text-xs font-black uppercase">
          <dt className="text-muted-foreground">Balance before</dt>
          <dd className="text-right tabular-nums">{formatWolfram(balanceBefore)} W</dd>
          <dt className="text-muted-foreground">{done ? 'Spent' : 'Cost'}</dt>
          <dd className="text-right tabular-nums">−{formatWolfram(price)} W</dd>
          <dt className="text-muted-foreground">After</dt>
          <dd className="text-right tabular-nums">{done ? <CountUp value={after} from={balanceBefore} delay={0.45} duration={0.9} format={formatWolfram} /> : formatWolfram(after)} W</dd>
        </dl>
        <div className="flex flex-wrap justify-end gap-3">
          {done ? (
            <>
              <button type="button" onClick={onClose} className="mt-box-sm mt-press bg-card px-5 py-3 font-black uppercase text-foreground">Close</button>
              {equippable && onEquip && (
                <button type="button" onClick={onEquip} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-5 py-3 font-black uppercase text-[#1F2937]">
                  <Check className="size-4" strokeWidth={3} /> Equip now
                </button>
              )}
            </>
          ) : (
            <>
              <button type="button" onClick={onClose} className="mt-box-sm mt-press bg-card px-5 py-3 font-black uppercase text-foreground">Cancel</button>
              <button type="button" disabled={pending} onClick={onConfirm} className="mt-box-sm mt-press bg-warning px-5 py-3 font-black uppercase text-[#1F2937]">
                {pending ? 'Buying…' : 'Confirm'}
              </button>
            </>
          )}
        </div>
      </div>
      {from && (
        <FlyBurst
          from={from}
          onDone={() => setFrom(null)}
          items={[
            ...Array.from({ length: Math.min(6, Math.max(3, Math.round(price / 400))) }, (_, k) => ({ node: <WolframIcon key={k} className="size-8" />, to: '/wallet' })),
            ...list.map((i) => ({ node: <MiniThumb key={i.id} item={i} size={56} />, to: INVENTORY })),
          ]}
          stagger={0.08}
          delay={0.1}
        />
      )}
    </Dialog>
  )
}
