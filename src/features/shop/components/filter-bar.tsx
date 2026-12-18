import { Check, Search } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '#/lib/utils'
import { SORTS, type ItemFilter, type SortKey } from '../lib/filters'
import { RARITY_META, TYPE_META } from '../lib/meta'
import { RARITIES, type ItemType, type Rarity } from '../lib/types'

const select = 'mt-box-sm bg-card px-3 py-2.5 text-xs font-black uppercase text-foreground'

/** Típus-szűrők (több is kijelölhető), keresés, ritkaság és rendezés. A `types` az oldalnak elérhető típusokat adja. */
export function FilterBar({ value, onChange, types, withSort = true, allOn = false }: { value: ItemFilter; onChange: (f: ItemFilter) => void; types: ItemType[]; withSort?: boolean; allOn?: boolean }) {
  // `allOn`: szűrő nélkül minden típus bekapcsoltnak látszik (✓); egy típusra kattintva csak az marad, a végén újra minden
  const everything = allOn && value.types.length === 0
  const toggle = (t: ItemType) => {
    if (everything) return onChange({ ...value, types: [t] })
    const next = value.types.includes(t) ? value.types.filter((x) => x !== t) : [...value.types, t]
    onChange({ ...value, types: allOn && next.length === types.length ? [] : next })
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {types.map((t) => {
          const on = everything || value.types.includes(t)
          return (
            <button
              key={t}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(t)}
              className={cn('mt-box-sm mt-press relative overflow-hidden px-3 py-2 text-xs font-black uppercase', on ? 'text-[#1F2937]' : 'bg-card text-foreground')}
            >
              <AnimatePresence initial={false}>
                {on && <motion.span key="fill" aria-hidden="true" className="absolute inset-0 origin-left bg-warning" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0, originX: 1 }} transition={{ duration: 0.22, ease: 'easeOut' }} />}
              </AnimatePresence>
              <span className="relative">{allOn && on && <Check className="mr-1.5 inline size-3" strokeWidth={4} />}{TYPE_META[t].label}</span>
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-3">
        <label className="mt-box-sm flex min-w-48 flex-1 items-center gap-2 bg-card px-3 py-2.5">
          <Search className="size-4 text-muted-foreground" strokeWidth={3} />
          <input
            value={value.search}
            onChange={(e) => onChange({ ...value, search: e.target.value })}
            placeholder="Search items"
            aria-label="Search items"
            className="w-full bg-transparent text-sm font-bold text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
        <select aria-label="Rarity" value={value.rarity} onChange={(e) => onChange({ ...value, rarity: e.target.value as Rarity | 'ALL' })} className={select}>
          <option value="ALL">All rarities</option>
          {RARITIES.map((r) => <option key={r} value={r}>{RARITY_META[r].label}</option>)}
        </select>
        {withSort && (
          <select aria-label="Sort" value={value.sort} onChange={(e) => onChange({ ...value, sort: e.target.value as SortKey })} className={select}>
            {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        )}
      </div>
    </div>
  )
}
