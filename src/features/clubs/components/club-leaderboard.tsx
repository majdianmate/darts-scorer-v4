import { useState } from 'react'
import { Crown } from 'lucide-react'
import { cn } from '#/lib/utils'
import { PlayerAvatar } from '#/features/matches/components/player-avatar'
import { useClubLeaderboard } from '../hooks/use-club-leaderboard'

const PODIUM = ['bg-warning text-[#1F2937]', 'bg-primary text-[#1F2937]', 'bg-brand-deep text-white'] as const
const SHOWN = 10

/** A klub ELO-ranglistája (a klub oldalán). */
export function ClubLeaderboard({ clubId, myMemberId }: { clubId: string; myMemberId?: string }) {
  const { data: rows = [], isPending, error } = useClubLeaderboard(clubId)
  const [all, setAll] = useState(false)
  const ranked = rows.filter((r) => r.rated > 0)
  const unranked = rows.filter((r) => r.rated === 0)
  const list = all ? rows : rows.slice(0, SHOWN)

  return (
    <section className='mx-5'>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="cl-display text-3xl">
          Leaderboard <span className="font-mono text-base font-bold text-muted-foreground">(ELO)</span>
        </h2>
        {rows.length > SHOWN && (
          <button type="button" onClick={() => setAll((a) => !a)} className="cl-brut-sm cl-press bg-card px-4 py-2 text-sm font-black uppercase text-foreground">
            {all ? 'Top 10' : `Show all ${rows.length}`}
          </button>
        )}
      </div>

      {isPending && <p className="font-bold text-muted-foreground">Loading…</p>}
      {error && <p className="font-bold text-destructive">Could not load the leaderboard.</p>}
      {!isPending && !error && rows.length === 0 && <p className="font-bold text-muted-foreground">No registered members yet.</p>}

      <ol className="space-y-3">
        {list.map((r) => {
          const rank = r.rated > 0 ? ranked.indexOf(r) : -1
          const record = r.clubMatches > 0 ? `${r.wins}W · ${r.clubMatches - r.wins}L` : 'No club matches'
          return (
            <li key={r.memberId} className={cn('cl-brut-sm flex items-center gap-4 bg-card px-4 py-3', r.rated === 0 && 'opacity-60')}>
              <span className={cn('cl-display grid size-11 shrink-0 place-items-center border-[3px] border-foreground text-xl', rank >= 0 && rank < 3 ? PODIUM[rank] : 'bg-muted text-foreground')}>
                {rank === 0 ? <Crown className="size-6" strokeWidth={3} /> : rank >= 0 ? rank + 1 : '–'}
              </span>
              <PlayerAvatar name={r.name} image={r.image} guest={false} size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-lg font-black">
                  {r.name}
                  {r.memberId === myMemberId && <span className="ml-2 font-mono text-xs font-bold text-muted-foreground">(you)</span>}
                </p>
                <p className="truncate font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{r.rated > 0 ? record : 'Unranked'}</p>
              </div>
              <span className="hidden items-center gap-1 sm:flex" aria-label="Recent form">
                {[...r.form].reverse().map((f, i) => (
                  <span key={i} className={cn('grid size-6 place-items-center rounded-sm border-2 border-foreground text-[10px] font-black', f === 'W' ? 'bg-emerald-400 text-black' : 'bg-red-400 text-black')}>{f}</span>
                ))}
              </span>
              {r.lastDelta !== null && (
                <span className={cn('rounded-sm border-2 border-foreground px-1.5 py-0.5 font-mono text-xs font-black', r.lastDelta > 0 ? 'bg-emerald-400 text-black' : r.lastDelta < 0 ? 'bg-red-400 text-black' : 'bg-muted text-foreground')}>
                  {r.lastDelta > 0 ? '+' : ''}{r.lastDelta}
                </span>
              )}
              <span className="cl-display w-20 shrink-0 text-right text-3xl tabular-nums">{r.rated > 0 ? r.elo : '–'}</span>
            </li>
          )
        })}
      </ol>
      {unranked.length > 0 && ranked.length > 0 && !all && rows.length > SHOWN && (
        <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{unranked.length} unranked member{unranked.length === 1 ? '' : 's'} — they appear after their first rated match.</p>
      )}
    </section>
  )
}