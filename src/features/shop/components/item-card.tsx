import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { cn } from '#/lib/utils'
import { useTilt } from '../hooks/use-tilt'
import { RARITY_META, TYPE_META } from '../lib/meta'
import type { ShopItem } from '../lib/types'
import { ItemPreview } from './item-art'
import { KIND_UI } from './kinds'

export function RarityTag({ rarity }: { rarity: ShopItem['rarity'] }) {
  const m = RARITY_META[rarity]
  return <span className={cn('border-2 border-[#0B1220] px-1.5 py-0.5 font-mono text-[10px] font-black uppercase', m.tag)}>{m.label}</span>
}

/** A kártya váza (shop és inventory közös): ritkaság-csík, előnézet, név, típus, ritkaság és a lent lévő tartalom. */
export function ItemCard({ item, highlight = false, isNew = false, children }: { item: ShopItem; highlight?: boolean; index?: number; isNew?: boolean; children: ReactNode }) {
  const to = { to: '/shop/$itemId' as never, params: { itemId: item.id } as never }
  const tilt = useTilt<HTMLElement>()
  const Action = KIND_UI[item.type].Action
  return (
    <article {...tilt} data-rarity={item.rarity} className={cn('mt-box shop-card flex flex-col overflow-hidden bg-card text-foreground', highlight && 'outline outline-[3px] outline-offset-2 outline-warning')}>
      <span aria-hidden className="shop-streak" />
      {isNew && <span className="shop-new">New</span>}
      <div className={cn('h-2 shrink-0', `shop-mood-${item.rarity.toLowerCase()}`)} style={{ background: RARITY_META[item.rarity].stripe }} />
      <div className="relative">
        <Link {...to} aria-label={`Open ${item.name}`} className="mt-dots grid h-36 place-items-center border-b-[3px] border-[var(--mt-ink)] px-3 no-underline">
          <span className="shop-parallax"><ItemPreview item={item} /></span>
        </Link>
        {Action && <Action item={item} />}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="cl-display truncate text-xl uppercase" style={{ lineHeight: 1.1 }}>
              <Link {...to} className="text-foreground no-underline hover:underline">{item.name}</Link>
            </h3>
            <p className="font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground">{TYPE_META[item.type].label}</p>
          </div>
          <RarityTag rarity={item.rarity} />
        </div>
        {item.description && <p className="border-2 border-dashed border-[var(--mt-ink)]/50 p-2 text-xs font-semibold text-muted-foreground">{item.description}</p>}
        <div className="mt-auto space-y-3">{children}</div>
      </div>
    </article>
  )
}
