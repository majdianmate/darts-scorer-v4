import type { CSSProperties } from 'react'
import { Crown, Trophy } from 'lucide-react'
import { cn } from '#/lib/utils'
import type { BoardView } from '../lib/board-view'
import type { TurnRow } from '../lib/history'
import type { TeamStanding } from '../lib/match-state'
import { TEAM_LETTERS } from '../lib/new-match-state'
import type { MatchStatsView } from '../lib/stats/engine'
import { STAT_TILES } from '../lib/stats-tiles'
import type { MatchTeamItem } from '../types/match.types'
import { DartboardBg } from './dartboard-bg'
import { PlayerCard } from './player-card'
import { Sparkline } from './sparkline'
import { TeamHistory } from './team-history'
import { TeamStatsFace } from './team-stats-face'

interface Props {
  index: number
  team: MatchTeamItem
  start: number
  legsToWin: number
  /** Hány szett kell a nyeréshez (null = nincs szett). */
  setsToWin: number | null
  standing: TeamStanding
  stats: MatchStatsView
  view: BoardView
  /** A csapat körei időrendben. */
  rows: TurnRow[]
  currentLegId: string | null
  isLeader: (tileKey: string) => boolean
  isCurrent: boolean
  currentPlayerId: string | null
  won: boolean
  canControl: boolean
  onSelectTeam: () => void
  onSelectPlayer: (playerId: string) => void
}

const SUBTITLE: Record<BoardView, string> = {
  score: '',
  stats: 'Team stats · this leg & match',
  history: 'Score history',
}

/** A pontszám-oldal alján látszó csapat-statisztikák. */
const STRIP = ['leg', 'prevLeg', 'game', 'first9', 'checkoutRate', '180']

function LegDots({ won, total, color }: { won: number; total: number; color: string }) {
  if (total > 7) return <span className="shrink-0 font-mono text-lg font-black text-white">{won}/{total}</span>
  return (
    <span className="flex shrink-0 items-center gap-2" aria-label={`${won} of ${total} legs`}>
      {Array.from({ length: total }, (_, i) =>
        i < won ? (
          <span key={i} className="grid size-9 place-items-center rounded-full border-[3px]" style={{ background: color, borderColor: color }}>
            <span className="size-3.5 rounded-full bg-black" />
          </span>
        ) : (
          <span key={i} className="size-9 rounded-full border-[3px] border-dashed border-white/50" />
        ),
      )}
    </span>
  )
}

export function TeamPanel({
  index, team, start, legsToWin, setsToWin, standing, stats, view, rows, currentLegId, isLeader,
  isCurrent, currentPlayerId, won, canControl, onSelectTeam, onSelectPlayer,
}: Props) {
  const clickable = canControl && !isCurrent && view === 'score'
  const pct = Math.min(100, Math.max(0, ((start - standing.remaining) / start) * 100))
  const teamView = stats.teams[team.id]
  const last = rows[rows.length - 1]?.score
  const recent = rows.slice(-8).map((r) => r.score)

  const score: CSSProperties = {
    fontSize: 'clamp(5rem, 32cqw, 17rem)',
    lineHeight: 0.8,
    color: '#fff',
    textShadow: isCurrent ? '0.05em 0.05em 0 #000' : `0.05em 0.05em 0 ${team.color}`,
    WebkitTextStroke: isCurrent ? '0.03em #000' : undefined,
    paintOrder: 'stroke fill',
  }

  const players = `${team.players.length} player${team.players.length === 1 ? '' : 's'}`
  const subtitle =
    view === 'score'
      ? `Team ${TEAM_LETTERS[index] ?? ''} · ${players}${setsToWin !== null ? ` · Sets ${standing.setsWon}/${setsToWin}` : ''}`
      : SUBTITLE[view]

  return (
    <section
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      title={clickable ? 'Set as the throwing team' : undefined}
      onClick={clickable ? onSelectTeam : undefined}
      onKeyDown={clickable ? (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onSelectTeam() } } : undefined}
      className={cn('mt-box flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-card', clickable && 'cursor-pointer')}
    >
      <header className="flex items-center gap-4 border-b-[3px] border-black bg-black px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 className="cl-display flex items-center gap-3 text-4xl sm:text-5xl" style={{ color: team.color, lineHeight: 1.05 }}>
            <span className="truncate">{team.name}</span>
            {won && <Trophy className="size-8 shrink-0" strokeWidth={3} aria-label="Winner" />}
          </h2>
          <p className="mt-1 truncate font-mono text-[11px] font-black uppercase tracking-wider text-white/60">{subtitle}</p>
        </div>
        <LegDots won={standing.legsWon} total={legsToWin} color={team.color} />
      </header>

      <div key={view} className="mt-flip flex min-h-0 flex-1 flex-col overflow-hidden">
      {view === 'stats' && <div className="min-h-0 flex-1 overflow-y-auto"><TeamStatsFace team={team} stats={stats} isLeader={isLeader} rows={rows} currentLegId={currentLegId} /></div>}        {view === 'history' && <div className="min-h-0 flex-1 overflow-y-auto"><TeamHistory rows={rows} color={team.color} /></div>}
        {view === 'score' && (
          <>
            <div className="relative isolate overflow-hidden" style={{ background: team.color, containerType: 'inline-size' }}>
              <DartboardBg className="pointer-events-none absolute -right-[22%] top-1/2 -z-10 w-[115%] -translate-y-1/2 text-black" />
              {!isCurrent && <div className="pointer-events-none absolute inset-0 -z-10 bg-[var(--mt-ink)]/60" />}

              {isCurrent && (
                <span className="absolute right-4 top-4 flex -rotate-2 items-center gap-2 bg-black px-3 py-1.5 text-sm font-black uppercase text-white">
                  <span className="size-2.5 rounded-full bg-warning" /> Throwing now
                </span>
              )}

              <div className="space-y-6 px-5 pb-6 pt-10">
                <p className="cl-display tabular-nums" style={score}>{standing.remaining}</p>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="h-4 min-w-24 flex-1 overflow-hidden rounded-sm border-[3px] border-black bg-black/70">
                    <div className="h-full bg-white" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-lg font-black text-black/80">OF {start}</span>
                  <span className="flex items-center gap-2 rounded-md border-[3px] border-black bg-black px-3 py-1.5 text-white">
                    <span className="font-mono text-[10px] font-black uppercase tracking-wider text-white/70">Last</span>
                    <span className="text-lg font-black tabular-nums">{last ?? '–'}</span>
                    <Sparkline values={recent} />
                  </span>
                </div>
              </div>
            </div>

            <div className={cn('grid gap-4 border-t-[3px] border-black p-4 pt-5', team.players.length > 1 && 'sm:grid-cols-2', !isCurrent && 'bg-card')} style={isCurrent ? { background: team.color } : undefined}>
              {team.players.map((pl) => {
                const here = pl.id === currentPlayerId
                return (
                  <PlayerCard key={pl.id} player={pl} stats={stats.players[pl.id]} up={isCurrent && here} next={!isCurrent && here} interactive={canControl && !here} onSelect={() => onSelectPlayer(pl.id)} />
                )
              })}
            </div>

            {teamView && (
              <div className="grid grid-cols-3 border-t-[3px] border-black bg-card text-foreground sm:grid-cols-6">
                {STRIP.map((key) => {
                  const tile = STAT_TILES.find((t) => t.key === key)
                  if (!tile) return null
                  return (
                    <div key={key} className="min-w-0 border-b-2 border-r-2 border-black/30 px-3 py-2.5 last:border-r-0 sm:border-b-0">
                      <p className="truncate font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground">{tile.label}</p>
                      <p className="flex items-center gap-1.5 truncate text-lg font-black tabular-nums">
                        {tile.text(teamView)}
                        {isLeader(key) && <Crown className="size-4 shrink-0 text-warning" strokeWidth={3} aria-label="Leader" />}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}