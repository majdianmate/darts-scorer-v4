import { useMemo, useState } from 'react'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import '#/features/clubs/clubs.css'
import '../shop.css'
import { BundleCard } from '../components/bundle-card'
import { BuyDialog } from '../components/buy-dialog'
import { FilterBar } from '../components/filter-bar'
import { ShopHeader } from '../components/shop-header'
import { ShopItemCard } from '../components/shop-item-card'
import { useBuyFlow } from '../hooks/use-buy-flow'
import { useInventory } from '../hooks/use-inventory'
import { bundlePrice } from '../lib/catalog'
import { applyFilter, EMPTY_FILTER, type ItemFilter } from '../lib/filters'
import { ITEMS, BUNDLES } from '../lib/items'
import { TYPE_ORDER } from '../lib/meta'

/** /shop: a katalógus (kiemelt bundle-ök és tételek), szűrhető, rendezhető; vásárlás megerősítéssel. */
export function ShopPage() {
  const { data, isPending, error } = useInventory()
  const [filter, setFilter] = useState<ItemFilter>(EMPTY_FILTER)
  const flow = useBuyFlow(data?.balance ?? 0)

  const qty = useMemo(() => new Map((data?.owned ?? []).map((o) => [o.itemId, o.qty])), [data])
  const ownedIds = useMemo(() => new Set(qty.keys()), [qty])
  const items = useMemo(() => applyFilter(ITEMS, filter), [filter])

  if (isPending) return <PageSpinner />
  if (error || !data) return <p className="p-8 font-bold text-muted-foreground">{error?.message ?? 'Could not load the shop.'}</p>

  const showBundles = filter.types.length === 0 && filter.rarity === 'ALL' && !filter.search

  return (
    <div className="clubs w-full min-w-0 max-w-7xl space-y-8 px-5">
      <ShopHeader kicker="Spend your Wolfram" title="Shop" balance={data.balance} tab="shop" />
      <FilterBar value={filter} onChange={setFilter} types={TYPE_ORDER} allOn />

      {showBundles && (
        <section className="space-y-4">
          <h2 className="cl-display text-3xl uppercase">Featured bundles</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {BUNDLES.map((b, k) => (
              <BundleCard key={b.id} index={k} bundle={b} owned={ownedIds} balance={data.balance} onBuy={() => flow.open({ kind: 'bundle', bundle: b, price: bundlePrice(b) })} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="cl-display text-3xl uppercase">Items <span className="font-mono text-base text-muted-foreground">({items.length})</span></h2>
        {items.length === 0 ? (
          <p className="font-bold text-muted-foreground">Nothing matches these filters.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((i, k) => (
              <ShopItemCard key={i.id} index={k} item={i} qty={qty.get(i.id) ?? 0} balance={data.balance} onBuy={() => flow.open({ kind: 'item', item: i })} />
            ))}
          </div>
        )}
      </section>

      {flow.target && (
        <BuyDialog
          target={flow.target}
          balanceBefore={flow.before}
          pending={flow.pending}
          done={flow.done}
          onConfirm={flow.confirm}
          onEquip={flow.equipNow}
          onClose={flow.close}
        />
      )}
    </div>
  )
}