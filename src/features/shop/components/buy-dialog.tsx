import type { CSSProperties } from 'react'
import { Check } from 'lucide-react'
import { Dialog } from '#/features/match/components/dialog'
import { formatWolfram } from '#/features/wallet/lib/kinds'
import { bundleItems, slotOf } from '../lib/catalog'
import type { Bundle, ShopItem } from '../lib/types'
import { ItemPreview } from './item-art'
import { Price } from './price'

/** Szikrák a siker pillanatában (12 apró négyzet szétrepül; a mozgáscsökkentés kikapcsolja). */
const SPARKS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2
  return { sx: Math.round(Math.cos(a) * 110), sy: Math.round(Math.sin(a) * 70), c: ['#FACC15', '#2DD4BF', '#F472B6', '#38BDF8'][i % 4] }
})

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

  return (
    <Dialog title={done ? 'Unlocked!' : 'Confirm purchase'} onClose={onClose} tone="bg-warning text-[#1F2937]">
      <div className="space-y-5 p-5">
        <div className="mt-dots relative grid min-h-32 place-items-center overflow-hidden border-[3px] border-[var(--mt-ink)] p-4">
          {done && SPARKS.map((s, i) => <span key={i} aria-hidden className="shop-spark" style={{ background: s.c, '--sx': `${s.sx}px`, '--sy': `${s.sy}px`, '--d': `${i * 20}ms` } as CSSProperties} />)}
          {target.kind === 'item' ? (
            <div className={done ? 'shop-pop' : undefined}><ItemPreview item={target.item} /></div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-4">
              {bundleItems(target.bundle).map((i) => <div key={i.id} className="scale-75"><ItemPreview item={i} /></div>)}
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
          <dd className="text-right tabular-nums">{formatWolfram(after)} W</dd>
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
    </Dialog>
  )
}
