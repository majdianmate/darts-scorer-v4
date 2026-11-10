import { useState } from 'react'
import { MoreHorizontal, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import type { FriendEntry } from '../types/friend.types'

const BANDS = ['bg-primary', 'bg-warning', 'bg-brand-deep', 'bg-foreground'] as const
const TILTS = ['-1.5deg', '1deg', '-0.5deg', '1.5deg']

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?'

interface PlayerCardProps {
  entry: FriendEntry
  index: number
  busy: boolean
  onRemove: () => void
  onBlock: () => void
}

export function PlayerCard({ entry, index, busy, onRemove, onBlock }: PlayerCardProps) {
  const { user } = entry
  const [open, setOpen] = useState(false)
  const [asking, setAsking] = useState<'remove' | 'block' | null>(null)
  const band = BANDS[index % BANDS.length]
  const close = () => { setOpen(false); setAsking(null) }

  return (
    <li className="mb-8 break-inside-avoid r-rise" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
      <article className="tilt-card r-brut relative overflow-hidden bg-card" style={{ '--tilt': TILTS[index % TILTS.length] } as React.CSSProperties}>
        <div className={cn('relative h-24 border-b-[3px] border-foreground', band)}>
          <span className="display absolute right-3 top-2 text-5xl text-white/30">#{String(index + 1).padStart(2, '0')}</span>
          <button type="button" onClick={() => setOpen(true)} aria-label={`Actions for ${user.displayName}`}
            className="r-brut r-press absolute left-3 top-3 grid size-9 place-items-center bg-card text-foreground">
            <MoreHorizontal className="size-5" strokeWidth={3} />
          </button>
        </div>

        <div className="px-5 pb-5">
          <div className="halftone relative -mt-12 grid size-24 place-items-center overflow-hidden rounded-full border-[3px] border-foreground bg-primary">
            {user.image ? (
              <img src={user.image} alt="" className="size-full object-cover" />
            ) : (
              <span className="display grid size-16 place-items-center rounded-full border-[3px] border-foreground bg-card text-2xl text-foreground">{initials(user.name)}</span>
            )}
          </div>
          <h3 className="display mt-3 truncate text-3xl">{user.displayName}</h3>
          <p className="mt-1 inline-block bg-foreground px-2 py-0.5 font-mono text-sm font-bold text-background">@{user.username}</p>

          {/* A statisztikák a meccs-rendszerből jönnek majd; addig üres jelölők. */}
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[['AVG', '—'], ['180s', '—'], ['WIN', '—']].map(([k, v]) => (
              <div key={k} className="border-[3px] border-foreground bg-secondary py-1.5">
                <dt className="text-[10px] font-black tracking-widest text-muted-foreground">{k}</dt>
                <dd className="display text-xl">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Átfordulós műveletpanel */}
        <div className={cn('stripes absolute inset-0 flex flex-col justify-center gap-3 p-5 transition-[transform,visibility] duration-300', open ? 'translate-x-0' : 'invisible translate-x-full')}>
          <button type="button" onClick={close} aria-label="Close actions"
            className="r-brut r-press absolute right-3 top-3 grid size-9 place-items-center bg-card text-foreground">
            <X className="size-5" strokeWidth={3} />
          </button>
          <p className="display text-2xl text-primary-foreground">{user.displayName}</p>
          {asking ? (
            <>
              <p className="display text-xl text-primary-foreground">{asking === 'remove' ? 'Remove from roster?' : 'Block for good?'}</p>
              <button type="button" disabled={busy} onClick={() => { (asking === 'remove' ? onRemove : onBlock)(); close() }}
                className="r-press border-[3px] border-foreground bg-destructive py-4 text-2xl font-black uppercase text-white shadow-[4px_4px_0_var(--jet)]">
                Yes, do it
              </button>
              <button type="button" onClick={() => setAsking(null)}
                className="r-press border-[3px] border-foreground bg-card py-3 text-xl font-black uppercase text-foreground shadow-[4px_4px_0_var(--jet)]">
                Cancel
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setAsking('remove')}
                className="r-press border-[3px] border-foreground bg-card py-4 text-2xl font-black uppercase text-foreground shadow-[4px_4px_0_var(--jet)]">
                Remove
              </button>
              <button type="button" onClick={() => setAsking('block')}
                className="r-press border-[3px] border-foreground bg-foreground py-4 text-2xl font-black uppercase text-background shadow-[4px_4px_0_var(--jet)]">
                Block
              </button>
            </>
          )}
        </div>
      </article>
    </li>
  )
}
