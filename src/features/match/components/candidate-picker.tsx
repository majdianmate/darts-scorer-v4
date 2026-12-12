import { useState } from 'react'
import { Check, Search } from 'lucide-react'
import type { Candidate } from '../lib/teams'
import { Dialog } from './dialog'
import { EloBadge } from './elo-badge'
import { PlayerAvatar } from './player-avatar'

interface Props {
  title: string
  onClose: () => void
  candidates: Candidate[]
  /** Már valamelyik csapatban lévők: nem választhatók újra. */
  usedKeys: Set<string>
  /** Hány hely van még a csapatban. */
  remaining: number
  onPick: (c: Candidate) => void
}

/** Játékos hozzáadása egy csapathoz. */
export function CandidatePicker({ title, onClose, candidates, usedKeys, remaining, onPick }: Props) {
  const [term, setTerm] = useState('')
  const t = term.trim().toLowerCase()
  const rows = candidates.filter((c) => !usedKeys.has(c.key) && (!t || c.name.toLowerCase().includes(t)))

  return (
    <Dialog title={title} onClose={onClose}>
      <div className="space-y-4 p-5">
        <label className="mt-box-sm flex items-center gap-2 bg-background px-3">
          <Search className="size-5 text-muted-foreground" strokeWidth={3} />
          <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Filter" aria-label="Filter players" autoFocus className="w-full bg-transparent py-2.5 font-bold focus:outline-none" />
        </label>
        <p className="text-xs font-black uppercase tracking-wider text-muted-foreground">
          {remaining > 0 ? `${remaining} spot${remaining === 1 ? '' : 's'} left in this team` : 'This team is full'}
        </p>
        <ul className="mt-box-sm max-h-72 overflow-y-auto bg-background">
          {rows.map((c) => (
            <li key={c.key}>
              <button type="button" disabled={remaining <= 0} onClick={() => onPick(c)}
                className="flex w-full items-center gap-3 border-b-2 border-dashed border-foreground/20 px-3 py-2.5 text-left last:border-0 hover:bg-muted disabled:opacity-50">
                <PlayerAvatar name={c.name} image={c.image} userId={c.userId} guest={c.isGuest} size={40} />
                <span className="min-w-0 flex-1 truncate font-bold">{c.name}{c.isGuest && <span className="ml-2 text-xs font-black uppercase text-muted-foreground">guest</span>}</span>
                {!c.isGuest && <EloBadge elo={c.elo} />}
              </button>
            </li>
          ))}
          {rows.length === 0 && <li className="p-4 text-sm font-bold text-muted-foreground">No one to add.</li>}
        </ul>
        <button type="button" onClick={onClose} className="mt-box-sm mt-press flex w-full items-center justify-center gap-2 bg-primary py-3 font-black uppercase text-primary-foreground">
          <Check className="size-5" strokeWidth={4} /> Done
        </button>
      </div>
    </Dialog>
  )
}
