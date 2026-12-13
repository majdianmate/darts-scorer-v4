import { useState } from 'react'
import type { BuyTarget } from '../components/buy-dialog'
import { slotOf } from '../lib/catalog'
import { useBuyBundle, useBuyItem, useEquip } from './use-shop-actions'

/**
 * A vásárlás-ablak állapota (a shop és az item oldal közös): melyik tétel, az egyenleg megnyitáskor,
 * a siker állapota, a megerősítés és az "Equip now".
 */
export function useBuyFlow(balance: number) {
  const buyItem = useBuyItem()
  const buyBundle = useBuyBundle()
  const equip = useEquip()
  const [target, setTarget] = useState<BuyTarget | null>(null)
  const [before, setBefore] = useState(0)
  const [done, setDone] = useState(false)

  const open = (t: BuyTarget) => { setBefore(balance); setDone(false); setTarget(t) }
  const close = () => { setTarget(null); setDone(false) }
  const confirm = () => {
    if (!target) return
    const opts = { onSuccess: () => setDone(true) }
    if (target.kind === 'item') buyItem.mutate(target.item.id, opts)
    else buyBundle.mutate(target.bundle.id, opts)
  }
  const equipNow = () => {
    if (target?.kind !== 'item') return
    const slot = slotOf(target.item.type)
    if (slot) equip.mutate({ slot, itemId: target.item.id }, { onSuccess: close })
  }

  return { target, before, done, pending: buyItem.isPending || buyBundle.isPending, open, close, confirm, equipNow }
}
