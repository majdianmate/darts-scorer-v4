import { Zap } from 'lucide-react'
import { useInventory } from '#/features/shop/hooks/use-inventory'
import '../darts-pass.css'
import { XP_BOOST_ITEM_ID } from '../lib/boost'
import { useActivateBoost } from '../hooks/use-pass-actions'

/** "Boost ×n": egy XP Boost aktiválása a készletből (nem látszik, ha nincs). Színei a pass témájából jönnek, ha a pass oldalán áll; máshol a megadott osztály. */
export function XpBoostButton({ className }: { className?: string }) {
  const { data } = useInventory()
  const activate = useActivateBoost()
  const qty = data?.owned.find((o) => o.itemId === XP_BOOST_ITEM_ID)?.qty ?? 0
  if (qty <= 0) return null
  return (
    <button
      type="button"
      disabled={activate.isPending}
      onClick={() => activate.mutate()}
      className={className ?? 'mt-box-sm mt-press dp-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-black uppercase disabled:opacity-50 md:px-4 md:py-2 md:text-xs'}
    >
      <Zap className="size-4" strokeWidth={3} fill="currentColor" /> Use boost · {qty}
    </button>
  )
}