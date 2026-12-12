import { Link } from '@tanstack/react-router'
import { Trophy } from 'lucide-react'
import { cn } from '#/lib/utils'
import { onColor } from '#/features/clubs/lib/colors'
import type { MatchListItem } from '../lib/match-list'
import { matchLine, startedLabel, STATUS } from '../lib/match-labels'
import { PlayerAvatar } from './player-avatar'

interface Props {
  match: MatchListItem
  /** A klub chip elrejthető (a klub saját oldalán felesleges). */
  showClub?: boolean
}

/** Egy meccs a listában: állapot, csapatok (állással), játékosok, szabályok. Kattintásra a meccs oldala. */
export function MatchCard({ match: m, showClub = true }: Props) {
  const status = STATUS[m.status]
  const sets = m.structure.setsToWin !== null

  return (
    <Link to="/match/$matchId" params={{ matchId: m.id }} className="mt-box mt-press flex h-full flex-col overflow-hidden bg-card text-left text-foreground no-underline">
      <header className="flex flex-wrap items-center gap-2 border-b-[3px] border-[var(--mt-ink)] px-4 py-3">
        <span className={cn('inline-flex items-center gap-1.5 border-2 border-[var(--mt-ink)] px-2 py-0.5 text-[11px] font-black uppercase', status.className)}>
          {m.status === 'ONGOING' && <span className="size-2 animate-pulse rounded-full bg-[#1F2937]" />}
          {status.label}
        </span>
        <span className="font-mono text-xs font-black text-muted-foreground">{startedLabel(m.startedAt)}</span>
        {showClub && m.club && (
          <span className="ml-auto max-w-[45%] truncate border-2 border-[var(--mt-ink)] px-2 py-0.5 text-[11px] font-black uppercase" style={{ background: m.club.color, color: onColor(m.club.color) }}>
            {m.club.name}
          </span>
        )}
      </header>

      <ul className="flex-1 space-y-2.5 p-4">
        {m.teams.map((t) => {
          const won = m.winnerTeamId === t.id
          return (
            <li key={t.id} className={cn('flex items-center gap-3 rounded-md border-2 border-[var(--mt-ink)] px-3 py-2.5', won && 'shadow-[3px_3px_0_var(--mt-ink)]')} style={{ background: `${t.color}40` }}>
              <span className="size-5 shrink-0 rounded-sm border-2 border-[var(--mt-ink)]" style={{ background: t.color }} />
              <span className="min-w-0 flex-1 truncate text-base font-black uppercase">{t.name}</span>
              {won && <Trophy className="size-5 shrink-0" strokeWidth={3} aria-label="Winner" />}
              {m.currentTeamId === t.id && m.status === 'ONGOING' && <span className="shrink-0 font-mono text-[10px] font-black uppercase text-muted-foreground">throwing</span>}
              <span className="shrink-0 font-mono text-lg font-black tabular-nums" title={sets ? 'Sets won' : 'Legs won'}>{sets ? t.sets : t.legs}</span>
              <span className="flex shrink-0">
                {t.players.map((p) => (
                  <PlayerAvatar key={p.id} name={p.name} image={p.image} userId={p.userId} guest={!p.userId} size={30} className="-ml-2 first:ml-0" />
                ))}
              </span>
            </li>
          )
        })}
      </ul>

      <footer className="border-t-2 border-dashed border-foreground/20 px-4 py-3 text-sm font-bold">{matchLine(m)}</footer>
    </Link>
  )
}
