import { ArrowRight } from 'lucide-react'
import { onColor } from '#/features/clubs/lib/colors'
import { TEAM_LETTERS, throwOrder, type TeamDraft } from '../lib/new-match-state'

const firstName = (name: string) => name.split(/\s+/)[0] ?? name

export function ThrowOrder({ teams }: { teams: TeamDraft[] }) {
  const slots = throwOrder(teams)
  return (
    <section className="mt-box bg-card p-5">
      <h2 className="mb-4 text-2xl font-black uppercase tracking-tight">Throw order</h2>
      {slots.length === 0 ? (
        <p className="text-sm font-semibold text-muted-foreground">Add players to see the order.</p>
      ) : (
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-3">
          {slots.map((s, n) => {
            const color = teams[s.team].color
            return (
              <li key={n} className="flex items-center gap-2">
                {n > 0 && <ArrowRight className="size-4 text-muted-foreground" strokeWidth={3} aria-hidden />}
                <span className="inline-flex items-center gap-2 rounded-md border-2 border-[var(--mt-ink)] px-3 py-1.5 text-sm shadow-[2px_2px_0_var(--mt-ink)]" style={{ background: color, color: onColor(color) }}>
                  <b className="font-black">{TEAM_LETTERS[s.team]}{s.index + 1}</b>
                  <span className="font-semibold">{firstName(s.player.name)}</span>
                </span>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}