import { useMemo, useState, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'
import { Shield, Zap } from 'lucide-react'
import { XpBoostButton } from '#/features/darts-pass/components/xp-boost-button'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { useCurrentUser } from '#/features/auth/hooks/use-current-user'
import '#/features/clubs/clubs.css'
import '../shop.css'
import { FilterBar } from '../components/filter-bar'
import { ItemSections } from '../components/item-sections'
import { InventoryItemCard } from '../components/inventory-item-card'
import { MiniThumb } from '../components/item-art'
import { PlayerPreview } from '../components/player-preview'
import { ShopHeader } from '../components/shop-header'
import { SwapIn } from '#/components/fx/swap-in'
import { useNewItems } from '../hooks/use-new-items'
import { useEquip } from '../hooks/use-shop-actions'
import { useInventory } from '../hooks/use-inventory'
import { getItem, slotOf } from '../lib/catalog'
import { kindOf } from '../lib/kinds'
import { applyFilter, EMPTY_FILTER, itemsOf, type ItemFilter } from '../lib/filters'
import { SLOT_LABEL, TYPE_ORDER } from '../lib/meta'
import { SLOTS } from '../lib/types'

const OWNABLE = TYPE_ORDER.filter((t) => kindOf(t).equippable)

/** /inventory: a felvett tételek előnézettel, a birtokolt tételek (equip / unequip), az ELO-pajzsok és a legutóbbi vásárlások. */
export function InventoryPage() {
  const { data, isPending, error } = useInventory()
  const { profile } = useCurrentUser()
  const equip = useEquip()
  const [filter, setFilter] = useState<ItemFilter>({ ...EMPTY_FILTER, sort: 'rarity' })

  const owned = useMemo(() => itemsOf((data?.owned ?? []).map((o) => o.itemId)).filter((i) => slotOf(i.type) !== null), [data])
  const shown = useMemo(() => applyFilter(owned, filter), [owned, filter])
  const ownedIds = useMemo(() => owned.map((i) => i.id), [owned])
  const fresh = useNewItems(ownedIds)

  if (isPending) return <PageSpinner />
  if (error || !data) return <p className="p-8 font-bold text-muted-foreground">{error?.message ?? 'Could not load your inventory.'}</p>

  const shields = data.owned.find((o) => o.itemId === 'elo-shield')?.qty ?? 0
  const boosts = data.owned.find((o) => o.itemId === 'xp-boost')?.qty ?? 0
  const recent = itemsOf(data.owned.map((o) => o.itemId)).slice(0, 3)
  const name = profile?.displayName || profile?.name || 'You'

  return (
    <div className="clubs w-full min-w-0 max-w-7xl space-y-8 px-5">
      <ShopHeader kicker={`${data.owned.length} item${data.owned.length === 1 ? '' : 's'} owned`} title="Inventory" balance={data.balance} tab="inventory" />

      {recent.length > 0 && (
        <section className="mt-box-sm flex flex-wrap items-center gap-3 bg-card p-3 text-foreground">
          <span className="font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">Recently bought</span>
          {recent.map((i) => (
            <span key={i.id} className="mt-box-sm inline-flex items-center gap-2 bg-muted/40 py-1 pl-1 pr-3 text-sm font-black"><MiniThumb item={i} size={36} />{i.name}</span>
          ))}
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
        <aside className="space-y-6">
          <h2 className="cl-display text-3xl uppercase">Equipped</h2>
          <PlayerPreview name={name} image={profile?.image ?? null} equipped={data.equipped} />

          <ul className="mt-box divide-y-[3px] divide-[var(--mt-ink)] bg-card text-foreground">
            {SLOTS.map((slot) => {
              const item = data.equipped[slot] ? getItem(data.equipped[slot]) : undefined
              return (
                <li key={slot} className="shop-slide flex items-center gap-3 px-3 py-2.5" style={{ '--i': SLOTS.indexOf(slot) } as CSSProperties}>
                  <SwapIn id={item?.id ?? 'empty'}><MiniThumb item={item} size={40} /></SwapIn>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground">{SLOT_LABEL[slot]}</span>
                    <SwapIn id={item?.id ?? 'empty'}><span className="block truncate font-black">{item?.name ?? 'Empty'}</span></SwapIn>
                  </span>
                  {item && (
                    <button type="button" disabled={equip.isPending} onClick={() => equip.mutate({ slot, itemId: null })} className="mt-box-sm mt-press bg-card px-3 py-1.5 text-[11px] font-black uppercase text-foreground">
                      Unequip
                    </button>
                  )}
                </li>
              )
            })}
          </ul>

          <section className="mt-box bg-[#0B3B3A] p-4 text-white">
            <h3 className="cl-display flex items-center gap-2 text-xl uppercase"><Shield className="size-5" strokeWidth={3} /> ELO shields: {shields}</h3>
            <p className="mt-2 text-sm font-semibold">{getItem('elo-shield')?.description}</p>
            <Link to={'/shop' as never} className="mt-3 inline-block font-mono text-xs font-black uppercase underline">Get more</Link>
          </section>

          <section className="mt-box bg-[#78350F] p-4 text-white">
            <h3 className="cl-display flex items-center gap-2 text-xl uppercase"><Zap className="size-5" strokeWidth={3} /> XP boosts: {boosts}</h3>
            <p className="mt-2 text-sm font-semibold">{getItem('xp-boost')?.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <XpBoostButton className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-4 py-2 text-xs font-black uppercase text-[#1F2937] disabled:opacity-50" />
              <Link to={'/shop' as never} className="font-mono text-xs font-black uppercase underline">Get more</Link>
            </div>
          </section>
        </aside>

        <div className="min-w-0 space-y-4">
          <FilterBar value={filter} onChange={setFilter} types={OWNABLE} withSort={false} />
          {shown.length === 0 ? (
            <div className="mt-box bg-card p-8 text-center text-foreground">
              <p className="cl-display text-2xl uppercase">Nothing here yet</p>
              <Link to={'/shop' as never} className="mt-box-sm mt-press mt-4 inline-block bg-warning px-5 py-3 font-black uppercase text-[#1F2937] no-underline">Visit the shop</Link>
            </div>
          ) : (
            <ItemSections
              items={shown}
              gridClass="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
              renderItem={(i, k) => {
                const slot = slotOf(i.type)!
                return (
                  <InventoryItemCard
                    key={i.id}
                    index={k}
                    isNew={fresh.has(i.id)}
                    item={i}
                    equipped={data.equipped[slot] === i.id}
                    pending={equip.isPending}
                    onEquip={() => equip.mutate({ slot, itemId: i.id })}
                    onUnequip={() => equip.mutate({ slot, itemId: null })}
                  />
                )
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}