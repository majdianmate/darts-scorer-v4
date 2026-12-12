import { useMemo, useState, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Check } from 'lucide-react'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { useCurrentUser } from '#/features/auth/hooks/use-current-user'
import '#/features/clubs/clubs.css'
import '../shop.css'
import { VictoryOverlay } from '../components/victory/victory-overlay'
import { isVictoryFx } from '../lib/victory-fx'
import { playSound } from '../lib/sound'
import { BuyDialog } from '../components/buy-dialog'
import { ItemPreview } from '../components/item-art'
import { RarityTag } from '../components/item-card'
import { PlayerPreview } from '../components/player-preview'
import { Price } from '../components/price'
import { ShopHeader } from '../components/shop-header'
import { ShopItemCard } from '../components/shop-item-card'
import { useBuyFlow } from '../hooks/use-buy-flow'
import { useInventory } from '../hooks/use-inventory'
import { useEquip } from '../hooks/use-shop-actions'
import { bundleFullPrice, bundleItems, bundlePrice, getItem, slotOf } from '../lib/catalog'
import { BUNDLES, ITEMS } from '../lib/items'
import { RARITY_META, TYPE_META } from '../lib/meta'

const TRY_ON = new Set(['frame', 'tag', 'flight'])

/** /shop/$itemId: egy tétel külön oldalon: nagy előnézet (próbáld fel), leírás, ár, vásárlás / equip, a bundle-ök, amikben benne van, és hasonló tételek. */
export function ItemPage({ itemId }: { itemId: string }) {
  const { data, isPending, error } = useInventory()
  const { profile } = useCurrentUser()
  const flow = useBuyFlow(data?.balance ?? 0)
  const equip = useEquip()
  const [fxPlaying, setFxPlaying] = useState(false)
  const item = getItem(itemId)
  const related = useMemo(() => (item ? ITEMS.filter((i) => i.type === item.type && i.id !== item.id).slice(0, 4) : []), [item])
  const inBundles = useMemo(() => BUNDLES.filter((b) => item && b.itemIds.includes(item.id)), [item])

  if (isPending) return <PageSpinner />
  if (error || !data) return <p className="p-8 font-bold text-muted-foreground">{error?.message ?? 'Could not load the shop.'}</p>
  if (!item) {
    return (
      <div className="clubs w-full max-w-3xl space-y-4 px-5">
        <p className="cl-display text-3xl uppercase">Item not found</p>
        <Link to={'/shop' as never} className="mt-box-sm mt-press inline-block bg-warning px-5 py-3 font-black uppercase text-[#1F2937] no-underline">Back to the shop</Link>
      </div>
    )
  }

  const slot = slotOf(item.type)
  const qty = data.owned.find((o) => o.itemId === item.id)?.qty ?? 0
  const owned = qty > 0
  const equipped = slot ? data.equipped[slot] === item.id : false
  const missing = item.price - data.balance
  const name = profile?.displayName || profile?.name || 'You'
  const tryOn = slot ? { ...data.equipped, [slot]: item.id } : data.equipped
  const quantities = new Map(data.owned.map((o) => [o.itemId, o.qty]))

  return (
    <div className="clubs w-full min-w-0 max-w-6xl space-y-8 px-5">
      <ShopHeader kicker={TYPE_META[item.type].label} title={item.name} balance={data.balance} tab="shop" />

      <Link to={'/shop' as never} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-3 py-2 text-sm font-black uppercase text-foreground no-underline">
        <ArrowLeft className="size-4" strokeWidth={3} /> Back to the shop
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section className="mt-box shop-rise overflow-hidden bg-card text-foreground">
          <div className="h-3" style={{ background: RARITY_META[item.rarity].stripe }} />
          <div className="mt-dots grid min-h-80 place-items-center p-8">
            {TRY_ON.has(item.type) ? (
              <div className="shop-float"><PlayerPreview name={name} image={profile?.image ?? null} equipped={tryOn} /></div>
            ) : (
              <div className="shop-float origin-center scale-[1.8]"><ItemPreview item={item} /></div>
            )}
          </div>
          {isVictoryFx(item.id) && (
            <div className="border-t-[3px] border-[var(--mt-ink)] p-3">
              <button type="button" onClick={() => setFxPlaying(true)} className="mt-box-sm mt-press w-full bg-warning px-5 py-3 font-black uppercase text-[#1F2937]">Play preview</button>
            </div>
          )}
          {item.type === 'throwSound' && item.art.audio && (
            <div className="border-t-[3px] border-[var(--mt-ink)] p-3">
              <button type="button" onClick={() => playSound(item.art.audio as string, { force: true })} className="mt-box-sm mt-press w-full bg-warning px-5 py-3 font-black uppercase text-[#1F2937]">Listen</button>
            </div>
          )}
          {TRY_ON.has(item.type) && <p className="border-t-[3px] border-[var(--mt-ink)] px-4 py-2 font-mono text-[11px] font-black uppercase text-muted-foreground">Try-on preview with your profile</p>}
        </section>

        <section className="shop-rise space-y-5" style={{ '--i': 2 } as CSSProperties}>
          <div className="flex flex-wrap items-center gap-3">
            <RarityTag rarity={item.rarity} />
            <span className="font-mono text-xs font-black uppercase text-muted-foreground">{TYPE_META[item.type].label}</span>
            {owned && <span className="inline-flex items-center gap-1 border-2 border-[#0B1220] bg-primary px-2 py-0.5 font-mono text-[10px] font-black uppercase text-primary-foreground"><Check className="size-3" strokeWidth={4} /> {item.stackable ? `×${qty} owned` : 'Owned'}</span>}
          </div>

          <p className="text-base font-semibold text-muted-foreground">{item.description ?? `A ${RARITY_META[item.rarity].label.toLowerCase()} ${TYPE_META[item.type].label.toLowerCase().replace(/s$/, '')} for your profile.`}</p>

          <div className="flex items-baseline gap-4"><Price amount={item.price} className="!text-3xl" /></div>

          <div className="space-y-3">
            {(!owned || item.stackable) &&
              (missing > 0 ? (
                <button type="button" disabled className="mt-box-sm mt-hatch w-full bg-muted px-5 py-4 text-base font-black uppercase text-foreground opacity-70">Not enough W −{missing.toLocaleString('en-US')}</button>
              ) : (
                <button type="button" onClick={() => flow.open({ kind: 'item', item })} className="mt-box-sm mt-press w-full bg-warning px-5 py-4 text-base font-black uppercase text-[#1F2937]">{item.stackable && owned ? 'Buy another' : 'Buy'}</button>
              ))}
            {slot && owned && (
              equipped ? (
                <div className="flex gap-3">
                  <button type="button" disabled className="mt-box-sm flex-1 bg-warning px-5 py-4 font-black uppercase text-[#1F2937]">Equipped</button>
                  <button type="button" disabled={equip.isPending} onClick={() => equip.mutate({ slot, itemId: null })} className="mt-box-sm mt-press flex-1 bg-card px-5 py-4 font-black uppercase text-foreground">Unequip</button>
                </div>
              ) : (
                <button type="button" disabled={equip.isPending} onClick={() => equip.mutate({ slot, itemId: item.id })} className="mt-box-sm mt-press w-full bg-primary px-5 py-4 font-black uppercase text-primary-foreground">Equip</button>
              )
            )}
          </div>

          {inBundles.length > 0 && (
            <div className="space-y-2">
              <h2 className="cl-display text-xl uppercase">Also in a bundle</h2>
              {inBundles.map((b, k) => (
                <div key={b.id} className="mt-box-sm shop-slide flex flex-wrap items-center justify-between gap-2 bg-card px-4 py-3 text-foreground" style={{ '--i': k } as CSSProperties}>
                  <span className="font-black uppercase">{b.name} <span className="font-mono text-[11px] text-muted-foreground">· {bundleItems(b).length} items</span></span>
                  <span className="inline-flex items-baseline gap-2"><Price amount={bundlePrice(b)} /><Price amount={bundleFullPrice(b)} struck /></span>
                </div>
              ))}
              <p className="font-mono text-[11px] font-bold uppercase text-muted-foreground">Bundles can be bought in the shop.</p>
            </div>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="cl-display text-3xl uppercase">More {TYPE_META[item.type].label.toLowerCase()}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r, k) => (
              <ShopItemCard key={r.id} index={k} item={r} qty={quantities.get(r.id) ?? 0} balance={data.balance} onBuy={() => flow.open({ kind: 'item', item: r })} />
            ))}
          </div>
        </section>
      )}

      {fxPlaying && isVictoryFx(item.id) && <VictoryOverlay fxId={item.id} title={name} subtitle="Preview: click anywhere to skip" color="#2C7BFF" skippable onDone={() => setFxPlaying(false)} />}

      {flow.target && (
        <BuyDialog target={flow.target} balanceBefore={flow.before} pending={flow.pending} done={flow.done} onConfirm={flow.confirm} onEquip={flow.equipNow} onClose={flow.close} />
      )}
    </div>
  )
}
