import { Gift, Sparkles } from 'lucide-react'
import { MiniThumb } from '#/features/shop/components/item-art'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { cn } from '#/lib/utils'
import '../darts-pass.css'
import type { RewardView } from '../lib/reward-view'

/** A jutalom képe négyzetben: Wolfram-érme, a shop tétel miniatűrje, ajándék (választós) vagy a Mythic helyfoglaló. */
export function RewardArt({ view, size = 48, className }: { view: RewardView; size?: number; className?: string }) {
  if (view.item) return <MiniThumb item={view.item} size={size} />
  const box = 'relative inline-grid shrink-0 place-items-center overflow-hidden rounded-md border-[3px] border-[#0B1220]'
  if (view.wolfram !== undefined)
    return (
      <span className={cn(box, 'bg-[#1A2333]', className)} style={{ width: size, height: size }}>
        <WolframIcon className="size-3/4" />
      </span>
    )
  if (view.rarity === 'MYTHIC')
    return (
      <span className={cn(box, 'dp-mythic', className)} style={{ width: size, height: size }}>
        <Sparkles className="relative z-10 size-1/2 text-white drop-shadow" strokeWidth={2.5} />
      </span>
    )
  return (
    <span className={cn(box, 'bg-gradient-to-br from-[#FBBF24] to-[#B45309]', className)} style={{ width: size, height: size }}>
      <Gift className="size-1/2 text-[#0B1220]" strokeWidth={2.5} />
    </span>
  )
}