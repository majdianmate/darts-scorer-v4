import { useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from '@tanstack/react-router'
import { Play } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useDisplayName } from '../hooks/use-display-name'
import { useTilt } from '../hooks/use-tilt'
import { isVictoryFx } from '../lib/victory-fx'
import { playSound } from '../lib/sound'
import { RARITY_META, TYPE_META } from '../lib/meta'
import type { ShopItem } from '../lib/types'
import { ItemPreview } from './item-art'
import { VictoryOverlay } from './victory/victory-overlay'

export function RarityTag({ rarity }: { rarity: ShopItem['rarity'] }) {
  const m = RARITY_META[rarity]
  return <span className={cn('border-2 border-[#0B1220] px-1.5 py-0.5 font-mono text-[10px] font-black uppercase', m.tag)}>{m.label}</span>
}

/** Victory effekt kártyáján az "előnézet" gomb: egy kattintásra lejátssza az animációt (mint a meccs végén). */
function FxPreviewButton({ item }: { item: ShopItem }) {
  const [on, setOn] = useState(false)
  const name = useDisplayName()
  if (!isVictoryFx(item.id)) return null
  return (
    <>
      <button
        type="button"
        onClick={() => setOn(true)}
        className="mt-box-sm mt-press absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 bg-warning px-2 py-1 text-[11px] font-black uppercase text-[#1F2937]"
      >
        <Play className="size-3" strokeWidth={3} fill="currentColor" /> Preview
      </button>
      {on && createPortal(
        <VictoryOverlay fxId={item.id} title={name} subtitle="Preview: click anywhere to skip" color={item.art.color} skippable onDone={() => setOn(false)} />,
        document.body,
      )}
    </>
  )
}

/** Dobás-hang kártyáján a "Listen" gomb: egy kattintásra lejátssza a hangot (a némítástól függetlenül, mert a felhasználó kérte). */
function SoundPreviewButton({ item }: { item: ShopItem }) {
  if (item.type !== 'throwSound' || !item.art.audio) return null
  return (
    <button
      type="button"
      onClick={() => playSound(item.art.audio as string, { force: true })}
      className="mt-box-sm mt-press absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 bg-warning px-2 py-1 text-[11px] font-black uppercase text-[#1F2937]"
    >
      <Play className="size-3" strokeWidth={3} fill="currentColor" /> Listen
    </button>
  )
}

/** A kártya váza (shop és inventory közös): ritkaság-csík, előnézet, név, típus, ritkaság és a lent lévő tartalom. */
export function ItemCard({ item, highlight = false, index = 0, children }: { item: ShopItem; highlight?: boolean; index?: number; children: ReactNode }) {
  const to = { to: '/shop/$itemId' as never, params: { itemId: item.id } as never }
  const tilt = useTilt<HTMLElement>()
  return (
    <article {...tilt} className={cn('mt-box shop-card shop-rise flex flex-col overflow-hidden bg-card text-foreground', highlight && 'outline outline-[3px] outline-offset-2 outline-warning')} style={{ '--i': index } as CSSProperties}>
      <span aria-hidden className="shop-streak" />
      <div className={cn('h-2 shrink-0', item.rarity === 'LEGENDARY' && 'shop-shine')} style={{ background: RARITY_META[item.rarity].stripe }} />
      <div className="relative">
        <Link {...to} aria-label={`Open ${item.name}`} className="mt-dots grid h-36 place-items-center border-b-[3px] border-[var(--mt-ink)] px-3 no-underline">
          <span className="shop-parallax"><ItemPreview item={item} /></span>
        </Link>
        <FxPreviewButton item={item} />
        <SoundPreviewButton item={item} />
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
