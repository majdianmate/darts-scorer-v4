import type { CSSProperties } from 'react'
import { Trophy } from 'lucide-react'
import { cn } from '#/lib/utils'
import { onColor } from '#/features/clubs/lib/colors'
import type { OutMode } from '../engine/checkout'
import type { BoardView } from '../lib/board-view'
import { checkoutRoute, dartLabel } from '../lib/checkout-route'
import type { TurnRow } from '../lib/history'
import type { TeamStanding } from '../lib/match-state'
import { TEAM_LETTERS } from '../lib/teams'
import type { MatchStatsView } from '../lib/stats/engine'
import type { PlayerView, TeamView } from '../lib/match-view'
import { DartBg } from './dart-bg'
import { LegPips } from './leg-pips'
import { PlayerCard } from './player-card'
import { TeamHistory } from './team-history'
import { TeamStatsFace } from './team-stats-face'
import { TeamStrip } from './team-strip'
import { Thrower } from './thrower'
import { VisitsStrip } from './visits-strip'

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
  /** A meccs kiszálló szabálya: ha megvan, a kiszállón lévő csapat panelén megjelenik a javasolt kiszálló. */
  outMode?: OutMode
  /** ELO Shield: a megnéző azonosítója és készlete; a saját játékosa kártyáján megjelenik a bekapcsoló gomb. */
  shield?: { viewerId: string; count: number; pending: boolean; onUse: (playerId: string) => void }
}

const SUBTITLE: Record<BoardView, string> = {
  score: '',
  stats: 'Team stats · this leg & match',
  history: 'Score history',
}

/** A sötét ("ghost") panel háttere: a várakozó csapaté. */
const GHOST_BG = '#06080C'

/** A játékos saját színe (a user beállításából), ha a lekérdezés hozza. */
const colorOf = (p: PlayerView): string | null => p.user?.color ?? null

/** Egy szín világossága (0–1). */
function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return 0.5
  const n = parseInt(m[1], 16)
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
}

/** Sötét háttéren is látszó változat: a nagyon sötét csapatszínt (pl. #1F2937) felvilágosítja. */
const liftOnDark = (hex: string) => (luminance(hex) < 0.28 ? `color-mix(in srgb, ${hex} 40%, #fff)` : hex)

/**
 * A csapat háttere: egy szín, vagy ha legalább két különböző színű tag van, a tagok színeiből linear-gradient.
 */
function teamFill(team: TeamView): string {
  const colors = [...new Set(team.players.map(colorOf).filter((c): c is string => !!c).map((c) => c.toLowerCase()))]
  return colors.length > 1 ? `linear-gradient(115deg, ${colors.join(', ')})` : team.color // team.color = élő szín (lib/live-colors)
}

/** A csapat átlag ELO-ja a regisztrált tagokból (null, ha nincs ilyen). */
function teamElo(team: TeamView): number | null {
  const v = team.players.map((p) => p.eloAfter ?? p.user?.elo).filter((e): e is number => typeof e === 'number')
  return v.length ? Math.round(v.reduce((s, e) => s + e, 0) / v.length) : null
}

/**
 * Egy csapat panelje. Két megjelenés:
 *  - aktív (dob): a csapat színére kitöltött panel, tömör szám fehér/sötét eltolt árnyékkal
 *  - várakozó: sötét panel, kontúros ("ghost") szám a csapat színével – kattintásra ő dob (hibajavítás)
 * Fent a csapat neve + átlag ELO + megnyert legek, középen a hátralévő pont (rács és nyíl-vízjel előtt),
 * alul a dobott pontok vonaldiagramja, a játékosok (alap statisztikákkal) és a csapat statisztika-sávja.
 */
export function TeamPanel({
  index, team, legsToWin, setsToWin, standing, stats, view, rows, currentLegId, isLeader,
  isCurrent, currentPlayerId, won, canPickStarter, onPickStarter, canSwitch, onSwitch, outMode, shield,
}: Props) {
  // Kezdő kiválasztása (még nincs állapot) vagy hibajavítás (a nem dobó csapat kártyájára kattintva ő dob most)
  const pick = view !== 'score' ? undefined : canPickStarter ? onPickStarter : canSwitch && !isCurrent ? () => onSwitch() : undefined
  const clickable = !!pick
  const scores = rows.map((r) => r.score)
  const teamView = stats.teams[team.id]
  const thrower = isCurrent ? (team.players.find((p) => p.id === currentPlayerId) ?? team.players[0]) : undefined

  const ghost = !isCurrent
  const route = outMode && !won ? checkoutRoute(standing.remaining, outMode) : null
  const accent = liftOnDark(team.color)
  const on = onColor(team.color)
  const ink = ghost ? '#fff' : on // a panelen olvasható szövegszín
  const bg = ghost ? GHOST_BG : teamFill(team)
  const line = ghost ? 'rgba(255,255,255,0.14)' : on === '#fff' ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.28)'

  const style = {
    background: bg,
    color: ink,
    '--tp-accent': accent,
    '--tp-ink': ink,
    '--tp-bg': ghost ? GHOST_BG : team.color,
    '--tp-surface': GHOST_BG,
    '--tp-spark': ghost ? accent : ink,
    '--tp-line': ghost ? `color-mix(in srgb, ${accent} 13%, transparent)` : on === '#fff' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)',
    '--tp-shadow': on === '#fff' ? 'rgba(0,0,0,0.55)' : '#fff',
  } as CSSProperties

  const meta = [
    teamElo(team) !== null ? `ELO ${teamElo(team)}` : null,
    view === 'score' ? `Team ${TEAM_LETTERS[index] ?? ''}` : null,
    view === 'score' && team.players.length > 1 ? `${team.players.length} players` : null,
    view === 'score' && setsToWin !== null ? `Sets ${standing.setsWon}/${setsToWin}` : null,
    view !== 'score' ? SUBTITLE[view] : null,
  ].filter(Boolean).join(' · ')

  const numberStyle: CSSProperties = {
    fontSize: 'clamp(3rem, min(28cqw, 112cqh), 15rem)',
    lineHeight: 0.85,
  }

  return (
    <section
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      title={clickable ? (canPickStarter ? 'This team throws first' : 'Make this team throw now') : undefined}
      onClick={pick}
      onKeyDown={pick ? (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick() } } : undefined}
      style={style}
      className={cn('tp mt-box group relative flex h-full min-h-0 min-w-0 flex-col overflow-hidden', clickable && 'tp--click cursor-pointer', won && 'outline outline-[5px] -outline-offset-[5px] outline-warning')}
    >
      <header className="flex shrink-0 items-start gap-4 border-b-2 px-5 py-4" style={{ borderColor: line }}>
        <div className="min-w-0 flex-1">
          <h2 className="tp-display flex items-center gap-3 text-[clamp(1.5rem,5cqw,2.75rem)] leading-[1.1]">
            <span className="truncate pr-2">{team.name}</span>
            {won && <Trophy className="size-8 shrink-0 text-warning" strokeWidth={3} aria-label="Winner" />}
          </h2>
          <p className="mt-1.5 truncate font-mono text-[11px] font-black uppercase tracking-[0.14em] opacity-70">{meta}</p>
        </div>
        <LegPips won={standing.legsWon} total={legsToWin} color={ghost ? accent : ink} />
      </header>

      <div key={view} className="mt-flip relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {view === 'stats' && (
          <div className="tp-surface min-h-0 flex-1 overflow-y-auto">
            <TeamStatsFace team={team} stats={stats} isLeader={isLeader} rows={rows} currentLegId={currentLegId} />
          </div>
        )}
        {view === 'history' && (
          <div className="tp-surface min-h-0 flex-1 overflow-y-auto">
            <TeamHistory rows={rows} />
          </div>
        )}
        {view === 'score' && (
          <div className="relative isolate flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
            {/* háttér: rács + átlós nyíl */}
            <div aria-hidden className="tp-grid pointer-events-none absolute inset-0 -z-10" />
            <DartBg className="pointer-events-none absolute -right-[12%] -top-[6%] -z-10 w-[82%] opacity-[0.16]" />

            <div className="tp-numbox relative flex min-h-[7rem] flex-1 items-center justify-center px-4 py-3">
              {isCurrent && !won && (
                <span className="absolute left-4 top-4 flex -rotate-2 items-center gap-2 bg-black px-3 py-1.5 text-xs font-black uppercase text-white">
                  <span className="size-2.5 animate-pulse rounded-full bg-warning" /> Throwing now
                </span>
              )}
              {clickable && (
                <span
                  className={cn(
                    'absolute left-4 top-4 -rotate-2 border-2 px-3 py-1.5 font-mono text-[11px] font-black uppercase tracking-wider transition-opacity',
                    ghost ? 'border-white/40 bg-black text-white' : 'border-black bg-white text-[#1F2937]',
                    canPickStarter ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
                  )}
                >
                  {canPickStarter ? 'Tap if this team throws first' : 'Tap to throw now'}
                </span>
              )}
              <p className={cn('tp-display tp-num tabular-nums', ghost ? 'tp-num--ghost' : 'tp-num--solid')} style={numberStyle}>
                {standing.remaining}
              </p>
              {thrower && <Thrower player={thrower} color={colorOf(thrower) ?? team.color} />}
            </div>

            {route && (
              <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t-2 px-5 py-2.5" style={{ borderColor: line }} title="Suggested checkout">
                <span className="font-mono text-[11px] font-black uppercase tracking-[0.16em] opacity-70">Checkout</span>
                <span className="flex flex-wrap items-center gap-x-3 font-mono text-lg font-black tabular-nums @md:text-xl">
                  {route.map((d, i) => (
                    <span key={i} className="flex items-center gap-3">
                      {i > 0 && <span aria-hidden className="opacity-40">›</span>}
                      <span className={cn(i === route.length - 1 && 'underline decoration-[3px] underline-offset-4')} style={{ color: ghost && i === route.length - 1 ? accent : undefined }}>{dartLabel(d)}</span>
                    </span>
                  ))}
                </span>
              </div>
            )}

            <VisitsStrip scores={scores} className="shrink-0 border-t-2 px-5 pb-3 pt-3" />

            <div className={cn('grid shrink-0 gap-3 border-t-2 p-4 pt-5', team.players.length > 1 && '@3xl:grid-cols-2')} style={{ borderColor: line }}>
              {team.players.map((pl) => {
                const here = pl.id === currentPlayerId
                return (
                  <PlayerCard
                    key={pl.id}
                    player={pl}
                    stats={stats.players[pl.id]}
                    up={isCurrent && here}
                    next={!isCurrent && here}
                    interactive={canSwitch && !(isCurrent && here)}
                    onSelect={() => onSwitch(pl.id)}
                    accent={accent}
                    onAccent={luminance(team.color) < 0.28 ? '#1F2937' : on}
                    ghost={ghost}
                    shieldOffer={shield && shield.count > 0 && pl.userId === shield.viewerId ? { count: shield.count, pending: shield.pending, onUse: () => shield.onUse(pl.id) } : undefined}
                  />
                )
              })}
            </div>

            <TeamStrip stats={teamView} isLeader={isLeader} line={line} />
          </div>
        )}
      </div>
    </section>
  )
}