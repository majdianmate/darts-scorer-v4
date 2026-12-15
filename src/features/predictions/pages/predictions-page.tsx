import { useState } from 'react'
import { FormAlert } from '#/features/auth/components/form-alert'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { SharedSidebar } from '../components/shared-sidebar'
import { nextColor } from '../lib/colors'
import { usePredictionUsers } from '../hooks/use-prediction'
import { CheckoutSizeView } from './checkout-size-view'
import { CheckoutView } from './checkout-view'
import { MarketsView } from './markets-view'
import { WinView } from './win-view'

const MAX_USERS = 6
const TABS = [
  { id: 'win', label: 'Win' },
  { id: 'checkout', label: 'Checkout' },
  { id: 'size', label: 'Checkout size' },
  { id: 'markets', label: 'Markets' },
] as const
type Tab = (typeof TABS)[number]['id']

/** Admin: a predikciós modellek. A felső váltóval lehet választani, melyik predikciót nézed; a kijelölt userek és az adat-szűrők közösek. */
export function PredictionsPage() {
  const users = usePredictionUsers()
  const [tab, setTab] = useState<Tab>('win')
  const [selected, setSelected] = useState<{ id: string; color: string }[]>([])
  const [lastMatches, setLastMatches] = useState(100)
  const [startingScore, setStartingScore] = useState<number | null>(null)

  if (users.isPending) return <PageSpinner />
  if (users.isError) return <FormAlert message={users.error.message} />

  const ids = selected.map((s) => s.id)
  const colors = new Map(selected.map((s) => [s.id, s.color]))
  const toggle = (id: string) =>
    setSelected((cur) => (cur.some((s) => s.id === id) ? cur.filter((s) => s.id !== id) : [...cur, { id, color: nextColor(cur.map((s) => s.color)) }]))

  const sidebar = (extra: React.ReactNode) => (
    <SharedSidebar
      users={users.data}
      colors={colors}
      max={MAX_USERS}
      onToggle={toggle}
      lastMatches={lastMatches}
      onLastMatchesChange={setLastMatches}
      startingScore={startingScore}
      onStartingScoreChange={setStartingScore}
    >
      {extra}
    </SharedSidebar>
  )
  const shared = { sidebar, ids, colors, lastMatches, startingScore }

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black uppercase">Prediction models</h1>
        <div role="tablist" aria-label="Prediction type" className="flex gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`brut-sm brut-press rounded-xl px-4 py-1.5 text-sm font-black uppercase ${tab === t.id ? 'bg-warning text-black' : 'bg-card'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>
      {tab === 'win' ? <WinView {...shared} /> : tab === 'checkout' ? <CheckoutView {...shared} /> : tab === 'size' ? <CheckoutSizeView {...shared} /> : <MarketsView {...shared} />}
    </main>
  )
}
