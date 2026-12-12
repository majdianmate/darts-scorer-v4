import { useState } from 'react'
import { Check, Search, Shuffle } from 'lucide-react'
import { cn } from '#/lib/utils'
import { MAX_PLAYERS, MAX_TEAMS, type Candidate } from '../lib/teams'
import { Dialog } from './dialog'
import { PlayerAvatar } from './player-avatar'
import { EloBadge } from './elo-badge'
import { Segmented, Switch } from './segmented'

interface Props {
  onClose: () => void
  candidates: Candidate[]
  /** A jelenleg csapatban lévők: ők alapból ki vannak jelölve. */
  initial: Set<string>
  initialCount: number
  /** `balance`: az ELO szerinti kiegyensúlyozás be van-e kapcsolva. */
  onGenerate: (count: number, players: Candidate[], balance: boolean) => void
}

/** Random csapatok: kiválasztod, kik játszanak és hány csapat legyen; alapból az ELO alapján kiegyensúlyozva osztja szét (kapcsolóval kikapcsolható). */
export function RandomTeams({ onClose, candidates, initial, initialCount, onGenerate }: Props) {
  const [term, setTerm] = useState('')
  const [balance, setBalance] = useState(true)
  const [count, setCount] = useState(Math.min(Math.max(initialCount, 2), MAX_TEAMS))
  const [picked, setPicked] = useState<Set<string>>(() => new Set(candidates.filter((c) => initial.has(c.key)).map((c) => c.key)))

  const toggle = (key: string) =>
    setPicked((p) => {
      const next = new Set(p)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const t = term.trim().toLowerCase()
  const rows = candidates.filter((c) => !t || c.name.toLowerCase().includes(t))
  const max = count * MAX_PLAYERS
  const n = picked.size
  const error = n < count ? `Pick at least ${count} players` : n > max ? `${count} teams fit ${max} players at most` : null

  const generate = () => {
    if (error) return
    onGenerate(count, candidates.filter((c) => picked.has(c.key)), balance)
    onClose()
  }

  return (
    <Dialog title="Random teams" onClose={onClose} tone="bg-warning text-[#1F2937]">
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-black uppercase">Teams</span>
          <Segmented label="Number of teams" value={count} onChange={setCount}
            options={Array.from({ length: MAX_TEAMS - 1 }, (_, k) => ({ value: k + 2, label: String(k + 2) }))} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>
            <span className="block text-sm font-black uppercase">Balance by ELO</span>
            <span className="block text-xs font-bold text-muted-foreground">{balance ? 'Teams get a similar average ELO (guests count as the average).' : 'Pure random, ELO is ignored.'}</span>
          </span>
          <Switch label="Balance teams by ELO" checked={balance} onChange={setBalance} />
        </div>

        <label className="mt-box-sm flex items-center gap-2 bg-background px-3">
          <Search className="size-5 text-muted-foreground" strokeWidth={3} />
          <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Filter" aria-label="Filter players" className="w-full bg-transparent py-2.5 font-bold focus:outline-none" />
        </label>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-black uppercase tracking-wider text-muted-foreground">{n} selected · up to {max}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPicked(new Set(candidates.map((c) => c.key)))} className="text-xs font-black uppercase underline">All</button>
            <button type="button" onClick={() => setPicked(new Set())} className="text-xs font-black uppercase underline">None</button>
          </div>
        </div>

        <ul className="mt-box-sm max-h-72 overflow-y-auto bg-background">
          {rows.map((c) => {
            const on = picked.has(c.key)
            return (
              <li key={c.key}>
                <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(c.key)}
                  className="flex w-full items-center gap-3 border-b-2 border-dashed border-foreground/20 px-3 py-2.5 text-left last:border-0 hover:bg-muted">
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-md border-2 border-[var(--mt-ink)]', on ? 'bg-primary text-primary-foreground' : 'bg-card')}>
                    {on && <Check className="size-4" strokeWidth={4} />}
                  </span>
                  <PlayerAvatar name={c.name} image={c.image} userId={c.userId} guest={c.isGuest} size={40} />
                  <span className="min-w-0 flex-1 truncate font-bold">{c.name}{c.isGuest && <span className="ml-2 text-xs font-black uppercase text-muted-foreground">guest</span>}</span>
                  {!c.isGuest && <EloBadge elo={c.elo} />}
                </button>
              </li>
            )
          })}
          {rows.length === 0 && <li className="p-4 text-sm font-bold text-muted-foreground">No players to pick.</li>}
        </ul>

        <p className="text-xs font-bold text-muted-foreground">Generating replaces the players of all teams; names and colours follow the players again.</p>
        {error && <p className="text-sm font-black uppercase text-warning">{error}</p>}

        <button type="button" onClick={generate} disabled={!!error}
          className="mt-box-sm mt-press flex w-full items-center justify-center gap-2 bg-primary py-3 font-black uppercase text-primary-foreground">
          <Shuffle className="size-5" strokeWidth={3} /> Generate teams
        </button>
      </div>
    </Dialog>
  )
}
