import type { CSSProperties } from 'react'
import { cn } from '#/lib/utils'
import { useTilt } from '../hooks/use-tilt'
import { bundleFullPrice, bundleItems, bundlePrice, rarityRank } from '../lib/catalog'
import { RARITY_META } from '../lib/meta'
import type { Bundle } from '../lib/types'
import { MiniThumb } from './item-art'
import { Price } from './price'

interface Props {
  bundle: Bundle
  owned: ReadonlySet<string>
  balance: number
  onBuy: () => void
  index?: number
}

/** Egy bundle: tételek miniben, áthúzott teljes ár, kedvezményes ár és a gomb (a már meglévő tételeket jelöli). */
export function BundleCard({ bundle, owned, balance, onBuy, index = 0 }: Props) {
  const items = bundleItems(bundle)
  const price = bundlePrice(bundle)
  const full = bundleFullPrice(bundle)
  const saving = Math.round((1 - price / full) * 100)
  const missing = items.filter((i) => !owned.has(i.id))
  const top = items.reduce((a, b) => (rarityRank(b.rarity) > rarityRank(a.rarity) ? b : a)).rarity
  const missingW = price - balance
  const tilt = useTilt<HTMLElement>()

  return (
    <article {...tilt} className="mt-box shop-card shop-rise flex flex-col overflow-hidden bg-card text-foreground" style={{ '--i': index } as CSSProperties}>
      <span aria-hidden className="shop-streak" />
      <div className={cn('h-2 shrink-0', top === 'LEGENDARY' && 'shop-shine')} style={{ background: RARITY_META[top].stripe }} />
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground">Bundle · {items.length} items</p>
            <h3 className="cl-display text-2xl uppercase" style={{ lineHeight: 1.1 }}>{bundle.name}</h3>
          </div>
          <span className="-rotate-3 border-2 border-[#0B1220] bg-[#EF4444] px-2 py-0.5 text-xs font-black uppercase text-white">Save {saving}%</span>
        </div>
        <div className="flex gap-2">
          {items.map((i) => (
            <span key={i.id} title={i.name + (owned.has(i.id) ? ' (owned)' : '')}><MiniThumb item={i} size={52} owned={owned.has(i.id)} /></span>
          ))}
        </div>
        <div className="mt-auto flex items-baseline gap-3">
          <Price amount={price} className="!text-3xl" />
          <Price amount={full} struck className="!text-base" />
        </div>
        {missing.length === 0 ? (
          <button type="button" disabled className="mt-box-sm bg-muted px-4 py-3 text-sm font-black uppercase opacity-70">Owned</button>
        ) : missingW > 0 ? (
          <button type="button" disabled className="mt-box-sm mt-hatch bg-muted px-4 py-3 text-sm font-black uppercase opacity-70">Not enough W −{missingW.toLocaleString('en-US')}</button>
        ) : (
          <button type="button" onClick={onBuy} className="mt-box-sm mt-press bg-warning px-4 py-3 text-sm font-black uppercase text-[#1F2937]">Buy bundle</button>
        )}
      </div>
    </article>
  )
}
