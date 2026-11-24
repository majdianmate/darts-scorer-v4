import { Check, Swords, Users } from 'lucide-react'
import { cn } from '#/lib/utils'
import { onColor } from '#/features/clubs/lib/colors'
import type { MyClub } from '#/features/clubs/types/club.types'
import type { Source } from '../lib/new-match-state'

interface Props { source: Source; clubs: MyClub[]; onChange: (s: Source) => void }

export function SourceSwitch({ source, clubs, onChange }: Props) {
  const big = (active: boolean) =>
    cn('mt-box-sm mt-press flex flex-1 items-center gap-3 px-4 py-3 text-left', active ? 'bg-[var(--mt-ink)] text-white' : 'bg-card text-foreground')
  return (
    <section className="space-y-4">
      <div role="radiogroup" aria-label="Match type" className="flex flex-col gap-3 sm:flex-row">
        <button type="button" role="radio" aria-checked={source.kind === 'CLUB'} className={big(source.kind === 'CLUB')}
          onClick={() => source.kind !== 'CLUB' && onChange({ kind: 'CLUB', clubId: null })}>
          <Swords className="size-6 shrink-0" strokeWidth={3} />
          <span><span className="block text-xl font-black uppercase leading-tight">Club match</span><span className="text-xs font-bold opacity-80">Players come from a club</span></span>
        </button>
        <button type="button" role="radio" aria-checked={source.kind === 'FRIENDS'} className={big(source.kind === 'FRIENDS')}
          onClick={() => source.kind !== 'FRIENDS' && onChange({ kind: 'FRIENDS' })}>
          <Users className="size-6 shrink-0" strokeWidth={3} />
          <span><span className="block text-xl font-black uppercase leading-tight">Friends match</span><span className="text-xs font-bold opacity-80">Players come from your friends</span></span>
        </button>
      </div>

      {source.kind === 'CLUB' && (
        clubs.length === 0 ? (
          <p className="mt-box-sm bg-muted p-4 text-center text-sm font-black uppercase text-muted-foreground">You are not in any club yet.</p>
        ) : (
          <div role="radiogroup" aria-label="Club" className="flex flex-wrap gap-3">
            {clubs.map((c) => {
              const on = source.clubId === c.id
              return (
                <button key={c.id} type="button" role="radio" aria-checked={on} onClick={() => onChange({ kind: 'CLUB', clubId: c.id })}
                  className={cn('mt-box-sm mt-press flex items-center gap-2 px-4 py-2 font-black uppercase', on && 'ring-4 ring-primary ring-offset-2 ring-offset-background')}
                  style={{ background: c.color, color: onColor(c.color) }}>
                  {on && <Check className="size-4" strokeWidth={4} />}{c.name}
                </button>
              )
            })}
          </div>
        )
      )}
    </section>
  )
}