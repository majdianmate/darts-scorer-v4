import { useEffect, useRef, type CSSProperties } from 'react'
import { Crown, Trophy } from 'lucide-react'
import { cn } from '#/lib/utils'
import type { BoardView } from '../lib/board-view'
import type { TurnRow } from '../lib/history'
import type { TeamStanding } from '../lib/match-state'
import { TEAM_LETTERS } from '../lib/teams'
import type { MatchStatsView } from '../lib/stats/engine'
import { STAT_TILES } from '../lib/stats-tiles'
import type { PlayerView, TeamView } from '../lib/match-view'
import { PlayerTag } from '#/components/player-tag'
import { useEquippedFrame, useEquippedTag } from '#/features/shop/hooks/use-cosmetics'
import { DartboardBg } from './dartboard-bg'
import { PlayerAvatar } from './player-avatar'
import { PlayerCard } from './player-card'
import { Sparkline } from './sparkline'
import { TeamHistory } from './team-history'
import { TeamStatsFace } from './team-stats-face'

interface Props {
  index: number
  team: TeamView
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
  /** Kezdő csapat még nincs (bull-off): a kártyára koppintva ez dob először. */
  canPickStarter: boolean
  onPickStarter: () => void
  /** A meccs folyamatban van és a felhasználó pontot vihet be: a nem dobó csapat kártyájára, vagy egy játékoskártyára kattintva ő dob most (hibajavítás). */
  canSwitch: boolean
  /** `playerId` nélkül a csapat soron lévő játékosa dob. */
  onSwitch: (playerId?: string) => void
}

const SUBTITLE: Record<BoardView, string> = {
  score: '',
  stats: 'Team stats · this leg & match',
  history: 'Score history',
}

/** A pontszám-oldal alján látszó csapat-statisztikák. */
const STRIP = ['leg', 'prevLeg', 'game', 'first9', 'checkoutRate', '180']

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] ?? '').join('').toUpperCase() || '?'

/** A játékos saját színe (a user beállításából), ha a lekérdezés hozza. */
const colorOf = (p: PlayerView): string | null => p.user?.color ?? null

/**
 * A csapat háttere: egy szín, vagy ha legalább két különböző színű tag van, a tagok színeiből linear-gradient.
 */
function teamFill(team: TeamView): string {
  const colors = [...new Set(team.players.map(colorOf).filter((c): c is string => !!c).map((c) => c.toLowerCase()))]
  return colors.length > 1 ? `linear-gradient(115deg, ${colors.join(', ')})` : team.color // team.color = élő szín (lib/live-colors)
}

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

/**
 * A most dobó játékos a pontszám mellett: profilkép keretben, alatta a neve. Játékosváltáskor (és amikor a csapat
 * dobása elkezdődik) a kép ugrálva becsúszik, a névcímke felcsúszik. Mozgáscsökkentésnél nincs animáció.
 */
function Thrower({ player, color }: { player: PlayerView; color: string }) {
  const frame = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLSpanElement>(null)
  const hasFrame = !!useEquippedFrame(player.userId)
  const hasTag = !!useEquippedTag(player.userId)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    frame.current?.animate(
      [
        { transform: 'translateX(70%) rotate(18deg) scale(0.55)', opacity: 0 },
        { transform: 'translateX(-6%) rotate(-2deg) scale(1.08)', opacity: 1, offset: 0.7 },
        { transform: 'translateX(0) rotate(3deg) scale(1)', opacity: 1 },
      ],
      { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
    )
    tag.current?.animate(
      [
        { transform: 'translate(-50%, 140%) rotate(-2deg)', opacity: 0 },
        { transform: 'translate(-50%, 0) rotate(-2deg)', opacity: 1 },
      ],
      { duration: 360, delay: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
    )
  }, [player.id])

  return (
    <div className={cn('relative hidden shrink-0 @md:block', hasTag ? 'pb-6' : 'pb-2')} style={{ width: 'clamp(5.5rem, 15cqw, 9.5rem)' }}>
      <div ref={frame} className="rotate-3" style={{ transformOrigin: '50% 70%' }}>
        {hasFrame ? (
          <PlayerAvatar name={player.name} image={player.image} userId={player.userId} size="fill" className="drop-shadow-[5px_5px_0_#000]" />
        ) : (
          <div className="aspect-square w-full overflow-hidden border-[3px] border-black bg-white shadow-[5px_5px_0_#000]">
            {player.image ? (
              <img src={player.image} alt={player.name} className="size-full object-cover" draggable={false} />
            ) : (
              <span className="cl-display grid size-full place-items-center text-4xl text-black" style={{ background: color }}>
                {initials(player.name)}
              </span>
            )}
          </div>
        )}
      </div>
      <span
        ref={tag}
        className="absolute bottom-0 left-1/2 max-w-[115%] -translate-x-1/2 -rotate-2 truncate whitespace-nowrap bg-black px-2.5 py-0.5 text-xs font-black uppercase tracking-wide text-white"
      >
        {player.name}
      </span>
      <div className="mt-2 flex justify-center"><PlayerTag userId={player.userId} /></div>
    </div>
  )
}

export function TeamPanel({
  index, team, legsToWin, setsToWin, standing, stats, view, rows, currentLegId, isLeader,
  isCurrent, currentPlayerId, won, canPickStarter, onPickStarter, canSwitch, onSwitch,
}: Props) {
  // Kezdő kiválasztása (még nincs állapot) vagy hibajavítás (a nem dobó csapat kártyájára kattintva ő dob most)
  const pick = view !== 'score' ? undefined : canPickStarter ? onPickStarter : canSwitch && !isCurrent ? () => onSwitch() : undefined
  const clickable = !!pick
  const teamView = stats.teams[team.id]
  const allScores = rows.map((r) => r.score)
  const thrower = isCurrent ? (team.players.find((p) => p.id === currentPlayerId) ?? team.players[0]) : undefined
  const fill = teamFill(team)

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
      title={clickable ? (canPickStarter ? 'This team throws first' : 'Make this team throw now') : undefined}
      onClick={pick}
      onKeyDown={pick ? (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick() } } : undefined}
      className={cn('mt-box relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-card', clickable && 'cursor-pointer')}
    >
      <header className="flex shrink-0 items-center gap-4 border-b-[3px] border-black bg-black px-5 py-4">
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
        {view === 'stats' && (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <TeamStatsFace team={team} stats={stats} isLeader={isLeader} rows={rows} currentLegId={currentLegId} />
          </div>
        )}
        {view === 'history' && (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <TeamHistory rows={rows} color={team.color} />
          </div>
        )}
        {view === 'score' && (
          <>
            {/* A színes rész a pontszámé: tölti ki a szabad helyet, a szám függőlegesen középen van */}
            <div className="relative isolate flex min-h-0 flex-1 flex-col justify-center overflow-hidden" style={{ background: fill, containerType: 'inline-size' }}>
              <DartboardBg className="pointer-events-none absolute -right-[22%] top-1/2 -z-10 w-[115%] -translate-y-1/2 text-black" />
              {!isCurrent && <div className="pointer-events-none absolute inset-0 -z-10 bg-[var(--mt-ink)]/60" />}

              {isCurrent && (
                <span className="absolute right-4 top-4 flex -rotate-2 items-center gap-2 bg-black px-3 py-1.5 text-sm font-black uppercase text-white">
                  <span className="size-2.5 rounded-full bg-warning" /> Throwing now
                </span>
              )}

              <div className="flex items-center justify-between gap-4 px-20 py-8">
                <p className="cl-display min-w-0 tabular-nums pb-1" style={score}>{standing.remaining}</p>
                {thrower && <Thrower player={thrower} color={colorOf(thrower) ?? team.color} />}
              </div>
            </div>

            <div className={cn('grid shrink-0 gap-4 border-t-[3px] border-black p-4 pt-5', team.players.length > 1 && 'sm:grid-cols-2', !isCurrent && 'bg-card')} style={isCurrent ? { background: fill } : undefined}>
              {team.players.map((pl) => {
                const here = pl.id === currentPlayerId
                return (
                  <PlayerCard key={pl.id} player={pl} stats={stats.players[pl.id]} up={isCurrent && here} next={!isCurrent && here} interactive={canSwitch && !(isCurrent && here)} onSelect={() => onSwitch(pl.id)} />
                )
              })}
            </div>

            {/* Az összes dobás minigráfja a játékosok alatt */}
            <div className="shrink-0 border-t-[3px] border-black bg-black/70">
              <Sparkline values={allScores} fluid area height={56} className="block w-full" color={team.color} />
            </div>

            {teamView && (
              <div className="grid shrink-0 grid-cols-3 border-t-[3px] border-black bg-card text-foreground sm:grid-cols-6">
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

      {/* Nem aktív csapat: halvány, vastag ferde csíkok az egész kártyán */}
      {!isCurrent && view === 'score' && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20"
          style={{ background: 'repeating-linear-gradient(-45deg, rgba(0,0,0,0.14) 0 40px, transparent 40px 80px)' }}
        />
      )}
    </section>
  )
}