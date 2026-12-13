import { useMemo, useState } from 'react'
import { cn } from '#/lib/utils'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import '#/features/clubs/clubs.css'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { CheckoutCard } from '../components/checkout-card'
import { CARD_RARITIES, CARD_RARITY_META, CHECKOUT_VALUES, cardRarity, collectionStats, convertValue, duplicateWolfram, spareCopies } from '../lib/checkout-cards'
import { useCards } from '../hooks/use-cards'
import { useConvertCards } from '../hooks/use-convert-cards'

type Show = 'all' | 'owned' | 'missing' | 'spare'
const SHOWS: { id: Show; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'owned', label: 'Owned' },
  { id: 'missing', label: 'Missing' },
  { id: 'spare', label: 'Spare' },
]

/** A kiszálló kártyák gyűjteménye: ritkaságonként (a legritkább elöl), a hiányzók szürkén; a felesleges példányok Wolframra válthatók. */
export function CardsPage() {
  const { data, isPending, error } = useCards()
  const convert = useConvertCards()
  const [show, setShow] = useState<Show>('all')
  const owned = useMemo(() => new Map((data ?? []).map((c) => [c.value, c])), [data])
  const stats = useMemo(() => collectionStats(data ?? []), [data])
  const spare = useMemo(() => convertValue(data ?? []), [data])

  if (isPending) return <PageSpinner />
  if (error) return <p className="p-8 font-bold text-muted-foreground">{error.message}</p>

  const pct = Math.round((stats.owned / stats.total) * 100)
  const busy = convert.isPending
  return (
    <div className="clubs w-full min-w-0 max-w-6xl space-y-8 px-5">
      <header>
        <p className="font-mono text-xs font-black uppercase tracking-widest text-muted-foreground">Collection</p>
        <h1 className="cl-display text-5xl md:text-6xl" style={{ lineHeight: 1 }}>Checkout cards</h1>
        <p className="mt-2 max-w-2xl font-semibold text-muted-foreground">
          Finish a leg from a score to collect its card. Get the same one again and you keep the spare copy: swap spares for Wolfram whenever you like (one copy always stays). The harder the finish, the more a spare is worth.
        </p>
      </header>

      <section className="mt-box bg-card p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="cl-display text-4xl tabular-nums" style={{ lineHeight: 1 }}>{stats.owned} <span className="text-muted-foreground">/ {stats.total}</span></p>
          <p className="font-mono text-xs font-black uppercase text-muted-foreground">{pct}% complete</p>
        </div>
        <div className="mt-3 h-4 overflow-hidden border-2 border-[#0B1220] bg-muted" role="progressbar" aria-valuenow={stats.owned} aria-valuemin={0} aria-valuemax={stats.total}>
          <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[...CARD_RARITIES].reverse().map((r) => (
            <div key={r} className="border-2 border-[#0B1220] p-2" style={{ background: `${CARD_RARITY_META[r].color}33` }}>
              <p className="font-mono text-[10px] font-black uppercase">{CARD_RARITY_META[r].label}</p>
              <p className="cl-display text-2xl tabular-nums" style={{ lineHeight: 1 }}>{stats.by[r].owned} / {stats.by[r].total}</p>
              <p className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-muted-foreground">
                spare <WolframIcon className="size-3.5" /> {CARD_RARITY_META[r].wolfram}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="radiogroup" aria-label="Show" className="mt-box-sm inline-flex overflow-hidden bg-card">
          {SHOWS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={show === s.id}
              onClick={() => setShow(s.id)}
              className={cn('px-4 py-2 text-sm font-black uppercase', i > 0 && 'border-l-2 border-[#0B1220]', show === s.id ? 'bg-[#0B1220] text-white' : 'bg-card text-foreground hover:bg-muted')}
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={spare.copies === 0 || busy}
          onClick={() => convert.mutate({})}
          className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-4 py-2.5 text-sm font-black uppercase text-[#1F2937] disabled:opacity-50"
        >
          <WolframIcon className="size-5" />
          {spare.copies === 0 ? 'No spare cards' : `Convert ${spare.copies} spare · +${spare.wolfram.toLocaleString('en-US')} W`}
        </button>
      </div>

      {[...CARD_RARITIES].reverse().map((r) => {
        const values = CHECKOUT_VALUES.filter((v) => cardRarity(v) === r)
          .filter((v) => (show === 'owned' ? owned.has(v) : show === 'missing' ? !owned.has(v) : show === 'spare' ? spareCopies(owned.get(v) ?? { count: 0 }) > 0 : true))
          .reverse()
        if (values.length === 0) return null
        return (
          <section key={r} className="space-y-3">
            <h2 className="cl-display text-3xl">
              {CARD_RARITY_META[r].label} <span className="font-mono text-base text-muted-foreground">{stats.by[r].owned}/{stats.by[r].total}</span>
            </h2>
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
              {values.map((v) => {
                const c = owned.get(v)
                const extra = c ? spareCopies(c) : 0
                return (
                  <div key={v} className="space-y-2">
                    <CheckoutCard value={v} count={c?.count ?? 0} firstAt={c?.firstAt} how={c} />
                    {extra > 0 && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => convert.mutate({ value: v })}
                        title={`Keep one, convert ${extra} spare for ${extra * duplicateWolfram(v)} Wolfram`}
                        className="mt-box-sm mt-press flex w-full items-center justify-center gap-1 bg-warning px-1 py-1.5 text-[11px] font-black uppercase text-[#1F2937] disabled:opacity-50"
                      >
                        <WolframIcon className="size-4" /> +{extra * duplicateWolfram(v)}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}