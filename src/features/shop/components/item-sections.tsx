import type { ReactNode } from 'react'
import { AnimatePresence } from 'motion/react'
import { CountUp } from '#/components/fx/count-up'
import { TYPE_META, TYPE_ORDER } from '../lib/meta'
import type { ItemType, ShopItem } from '../lib/types'
import { Reveal } from './reveal'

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
            <span className="font-mono text-base text-muted-foreground">
              (<CountUp value={list.length} duration={0.4} />)
            </span>
          </h2>
          <div className={gridClass}>
            <AnimatePresence mode="popLayout">
              {list.map((item, k) => (
                <Reveal key={item.id} index={k}>
                  {renderItem(item, k)}
                </Reveal>
              ))}
            </AnimatePresence>
          </div>
        </section>
      ))}
    </div>
  )
}
