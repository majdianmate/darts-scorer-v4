import type { ReactNode } from 'react'
import { TYPE_META, TYPE_ORDER } from '../lib/meta'
import type { ItemType, ShopItem } from '../lib/types'

/** A tételek kategóriánként csoportosítva (Avatar frames, Name tags, …): minden kategóriának saját fejléce és rácsa van. */
export function ItemSections({
  items,
  gridClass,
  renderItem,
}: {
  items: ShopItem[]
  /** A kategóriák rácsának osztályai (oszlopok, hézag). */
  gridClass: string
  /** Egy tétel kártyája; `index` a kategórián belüli sorszám (a belépő animációhoz). */
  renderItem: (item: ShopItem, index: number) => ReactNode
}) {
  const groups = TYPE_ORDER.map((type) => ({ type, list: items.filter((i) => i.type === type) })).filter((g) => g.list.length > 0)

  return (
    <div className="space-y-10">
      {groups.map(({ type, list }) => (
        <section key={type} aria-labelledby={`cat-${type}`} className="space-y-4">
          <h2 id={`cat-${type}`} className="cl-display flex items-baseline gap-3 border-b-[3px] border-[var(--mt-ink)] pb-2 text-3xl uppercase">
            {TYPE_META[type as ItemType].label}
            <span className="font-mono text-base text-muted-foreground">({list.length})</span>
          </h2>
          <div className={gridClass}>{list.map((item, k) => renderItem(item, k))}</div>
        </section>
      ))}
    </div>
  )
}
