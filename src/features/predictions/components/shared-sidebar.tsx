import type { ReactNode } from 'react'
import type { PredictionUser } from '../lib/types'
import { UserPicker } from './user-picker'

const SCORES = [301, 501, 701, 1001] as const
const LAST = [20, 50, 100, 200, 500, 1000, 5000] as const
const field = 'brut-sm mt-1 w-full rounded-lg bg-background px-2 py-1.5 font-mono text-sm'

interface Props {
  users: PredictionUser[]
  colors: ReadonlyMap<string, string>
  max: number
  onToggle: (id: string) => void
  lastMatches: number
  onLastMatchesChange: (n: number) => void
  startingScore: number | null
  onStartingScoreChange: (score: number | null) => void
  /** A nézet saját panelei (pl. meccshossz, súlyok). */
  children?: ReactNode
}

/** A két nézet (win / checkout) közös bal oldala: a userek, és az adatot szűrő beállítások. */
export function SharedSidebar({ users, colors, max, onToggle, lastMatches, onLastMatchesChange, startingScore, onStartingScoreChange, children }: Props) {
  return (
    <div className="space-y-4">
      <UserPicker users={users} colors={colors} max={max} onToggle={onToggle} />
      <section className="brut space-y-3 rounded-2xl bg-card p-4" aria-label="Data">
        <h2 className="font-black uppercase">Data</h2>
        <label className="block text-sm font-bold">
          Last matches per player
          <select value={lastMatches} onChange={(e) => onLastMatchesChange(Number(e.target.value))} className={field}>
            {LAST.map((n) => (
              <option key={n} value={n}>
                {n === 5000 ? 'All' : n}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-bold">
          Starting score
          <select value={startingScore ?? ''} onChange={(e) => onStartingScoreChange(e.target.value === '' ? null : Number(e.target.value))} className={field}>
            <option value="">Any</option>
            {SCORES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <p className="text-[11px] text-muted-foreground">Filters which past matches are counted, for every model.</p>
      </section>
      {children}
    </div>
  )
}
