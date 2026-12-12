import { Check, Shield, Users } from 'lucide-react'
import { useClubs } from '#/features/clubs/hooks/use-clubs'
import { cn } from '#/lib/utils'
import { readableOn, withSource, type Draft, type MatchKind } from '../../lib/new-match-draft'

const KINDS: { kind: MatchKind; title: string; hint: string; Icon: typeof Users }[] = [
  { kind: 'FRIENDS', title: 'Friends match', hint: 'You and your friends.', Icon: Users },
  { kind: 'CLUB', title: 'Club match', hint: 'Play with the members of one of your clubs.', Icon: Shield },
]

/** 1. lépés: barát- vagy klub-meccs; klubnál melyik klub. */
export function SourceStep({ draft, onChange }: { draft: Draft; onChange: (d: Draft) => void }) {
  const clubs = useClubs()

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {KINDS.map(({ kind, title, hint, Icon }) => {
          const on = draft.kind === kind
          return (
            <button
              key={kind}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(withSource(draft, kind, kind === 'CLUB' ? draft.clubId : null))}
              className={cn('mt-box-sm mt-press flex flex-col items-start gap-3 p-5 text-left', on ? 'bg-primary text-primary-foreground' : 'bg-card')}
            >
              <span className="flex w-full items-center justify-between">
                <Icon className="size-8" strokeWidth={2.5} />
                {on && <Check className="size-6" strokeWidth={4} />}
              </span>
              <span className="text-2xl font-black uppercase leading-none">{title}</span>
              <span className={cn('text-sm font-medium', on ? 'opacity-90' : 'text-muted-foreground')}>{hint}</span>
            </button>
          )
        })}
      </div>

      {draft.kind === 'CLUB' && (
        <section aria-label="Club">
          <h3 className="mb-3 text-sm font-black uppercase">Which club?</h3>
          {clubs.isPending ? (
            <p className="text-sm font-bold text-muted-foreground">Loading clubs…</p>
          ) : !clubs.data || clubs.data.length === 0 ? (
            <p className="mt-box-sm mt-hatch bg-card p-4 text-sm font-bold">You are not in any club yet.</p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {clubs.data.map((club) => {
                const on = draft.clubId === club.id
                return (
                  <li key={club.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => onChange(withSource(draft, 'CLUB', club.id))}
                      className={cn('mt-box-sm mt-press flex w-full items-center gap-3 p-3 text-left', on ? 'bg-warning text-[#1F2937]' : 'bg-card')}
                    >
                      <span className="grid size-10 shrink-0 place-items-center border-2 border-[var(--mt-ink)] text-sm font-black" style={{ background: club.color, color: readableOn(club.color) }}>
                        {club.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-black uppercase">{club.name}</span>
                        <span className="block text-xs font-bold opacity-70">{club._memberCount} members</span>
                      </span>
                      {on && <Check className="size-5 shrink-0" strokeWidth={4} />}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}