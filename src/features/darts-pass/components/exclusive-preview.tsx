import { useState } from 'react'
import { ItemPreview, MiniThumb } from '#/features/shop/components/item-art'
import { KIND_UI } from '#/features/shop/components/kinds'
import { slotOf } from '#/features/shop/lib/catalog'
import { TYPE_META } from '#/features/shop/lib/meta'
import type { Equipped, ShopItem } from '#/features/shop/lib/types'
import { UserCard } from '#/features/user-card/components/user-card'
import { useMyCard } from '#/features/user-card/hooks/use-my-card'
import { cn } from '#/lib/utils'
import type { Exclusive } from '../lib/exclusives'
import { Modal } from './modal'

type WithItem = Exclusive & { item: ShopItem }

/**
 * Egy jutalom megnézése: a passok listájáról az exkluzívok, a pass oldalán a kártya szeme nyitja. A saját kártya a tétellel felvéve (keret, címke, flight ...)
 * és a tétel saját lejátszója (win animáció, score display, belépő animáció, téma, hang). A tételek között (exkluzívok, választós jutalom) itt is lehet váltani.
 */
export function ExclusivePreview({ items, initial, onClose }: { items: WithItem[]; initial: number; onClose: () => void }) {
  const [i, setI] = useState(Math.min(initial, items.length - 1))
  const cur = items[i]!
  const slot = slotOf(cur.item.type)
  const tryOn: Equipped = slot ? { [slot]: cur.item.id } : {}
  const card = useMyCard(tryOn)
  const Detail = KIND_UI[cur.item.type].Detail
  return (
    <Modal title={cur.item.name} onClose={onClose}>
      <div className="flex max-h-[72vh] flex-col items-center gap-4 overflow-y-auto">
        <p className="font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">
          {TYPE_META[cur.item.type].singular} · Level {cur.level}{cur.item.passOnly ? ' · Mythic, only from this pass' : ''}
        </p>
        <div className="dp-stage flex w-full flex-col items-center gap-4 border-[3px] border-[#0B1220] p-4">
          <UserCard {...card} className="w-[15rem]" />
          <div className="w-full max-w-xs overflow-hidden rounded-md border-[3px] border-white/15 bg-black/30">
            <div className="grid place-items-center overflow-hidden p-3"><ItemPreview item={cur.item} name={card.name} /></div>
            {Detail && <Detail item={cur.item} name={card.name} />}
          </div>
        </div>
        {cur.item.description && <p className="text-center text-sm font-semibold text-muted-foreground">{cur.item.description}</p>}
        {items.length > 1 && (
          <ul className="flex flex-wrap justify-center gap-2" aria-label="Rewards">
            {items.map((x, n) => (
              <li key={x.item.id}>
                <button
                  type="button"
                  aria-label={x.item.name}
                  aria-current={n === i}
                  onClick={() => setI(n)}
                  className={cn('mt-press rounded-md p-0.5', n === i && 'dp-selected')}
                >
                  <MiniThumb item={x.item} size={44} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}