import { useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { Crosshair, Flame, TrendingUp, Trophy, X, Zap } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useClubLeaderboard } from '#/features/clubs/hooks/use-club-leaderboard'
import { onColor } from '#/features/clubs/lib/colors'
import '../matches.css'
import { progress } from '../lib/match-progress'
import { legsToWin } from '../lib/match-state'
import { x01Config } from '../lib/match-view'
import type { MatchStatsView } from '../lib/stats/engine'
import type { MatchDetail } from '../types/match.types'
import { PlayerAvatar } from './player-avatar'
import { Podium } from './podium'

interface Props {
  match: MatchDetail
  stats: MatchStatsView
  onClose: () => void
}

const OUT: Record<string, string> = { DOUBLE: 'Double out', STRAIGHT: 'Straight out', MASTER: 'Master out' }

export function MatchResult({ match: m, stats, onClose }: Props) {
  const board = useClubLeaderboard(m.club?.id ?? null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const winner = m.teams.find((t) => t.id === m.winnerTeamId)
  if (!winner) return null

  const cfg = x01Config(m.gameConfig)
  const prog = progress(m.legs, legsToWin(m), m.setsToWin)
  const legsOf = (id: string) => m.legs.filter((l) => l.winnerTeamId === id).length
  const mainScore = (id: string) => (m.setsToWin !== null ? (prog.setsWon.get(id) ?? 0) : legsOf(id))
  const minutes = m.endedAt ? Math.max(0, Math.round((new Date(m.endedAt).getTime() - new Date(m.startedAt).getTime()) / 60000)) : null
  const duration = minutes === null ? null : minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes} min`

  const people = m.teams.flatMap((t) => t.players.map((p) => ({ p, team: t, s: stats.players[p.id] })))

  // Legjobb kiszálló: a leget záró kör pontja
  let bestCheckout: { score: number; playerId: string } | null = null
  for (const l of m.legs) {
    if (!l.winnerTeamId) continue
    const last = [...m.turns].reverse().find((t) => t.legId === l.id && t.teamId === l.winnerTeamId)
    if (last && !last.forced && (!bestCheckout || last.score > bestCheckout.score)) bestCheckout = { score: last.score, playerId: last.playerId }
  }

  const top = <T,>(items: T[], value: (x: T) => number | null) =>
    items.reduce<{ item: T; v: number } | null>((best, x) => {
      const v = value(x)
      return v !== null && (!best || v > best.v) ? { item: x, v } : best
    }, null)

  const avg = top(people, (x) => (x.s && x.s.darts.darts > 0 ? x.s.average : null))
  const high = top(people, (x) => (x.s && x.s.highest > 0 ? x.s.highest : null))
  const maxes = top(people, (x) => (x.s && x.s.buckets.n180 > 0 ? x.s.buckets.n180 : null))
  const co = bestCheckout ? people.find((x) => x.p.id === bestCheckout!.playerId) : undefined

  const awards = [
    avg && { key: 'avg', Icon: TrendingUp, label: 'Best average', value: avg.v.toFixed(1), who: avg.item },
    high && { key: 'high', Icon: Zap, label: 'Highest visit', value: String(high.v), who: high.item },
    maxes && { key: '180', Icon: Flame, label: 'Most 180s', value: `×${maxes.v}`, who: maxes.item },
    co && bestCheckout && { key: 'co', Icon: Crosshair, label: 'Best checkout', value: String(bestCheckout.score), who: co },
  ].filter((a): a is NonNullable<typeof a> => !!a)

  // Pódium: a meccs játékosai a meccsen mért átlag szerint
  const ranking = people
    .flatMap((x) => (x.s && x.s.darts.darts > 0 ? [{ ...x, avg: x.s.average }] : []))
    .sort((a, b) => b.avg - a.avg)

  const eloRows = people
    .flatMap(({ p, team }) => (p.eloBefore != null && p.eloAfter != null ? [{ p, team, before: p.eloBefore, after: p.eloAfter, delta: p.eloAfter - p.eloBefore }] : []))
    .sort((a, b) => b.delta - a.delta)

  const inMatch = new Set(m.teams.flatMap((t) => t.players.map((p) => p.userId)).filter((u): u is string => !!u))
  const clubTop = (board.data ?? []).filter((r) => r.rated > 0).slice(0, 5)

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-4 sm:p-8" onClick={onClose} role="dialog" aria-modal="true" aria-label="Match result">
      <div className="mt-box mx-auto w-full max-w-4xl overflow-hidden bg-card text-foreground" onClick={(e) => e.stopPropagation()}>
        {/* Győztes */}
        <header className="relative border-b-[3px] border-black px-6 py-8 sm:px-10" style={{ background: winner.color, color: onColor(winner.color) }}>
          <button type="button" onClick={onClose} aria-label="Close" className="mt-box-sm mt-press absolute right-4 top-4 grid size-11 place-items-center bg-card text-foreground">
            <X className="size-5" strokeWidth={3} />
          </button>
          <p className="flex items-center gap-2 font-mono text-sm font-black uppercase tracking-widest">
            <Trophy className="size-5" strokeWidth={3} /> Winner
          </p>
          <h2 className="cl-display mt-1 break-words text-5xl sm:text-7xl" style={{ lineHeight: 1 }}>{winner.name}</h2>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 rounded-md border-[3px] border-black bg-black px-4 py-2 text-white">
              {m.teams.map((t, i) => (
                <span key={t.id} className="flex items-center gap-3">
                  {i > 0 && <span className="text-white/40">–</span>}
                  <span className="cl-display text-4xl tabular-nums" style={{ color: t.color }}>{mainScore(t.id)}</span>
                </span>
              ))}
              <span className="ml-1 font-mono text-[11px] font-black uppercase tracking-wider text-white/60">{m.setsToWin !== null ? 'sets' : 'legs'}</span>
            </div>
            <p className="font-mono text-xs font-black uppercase tracking-wider">
              {cfg.startingScore} · {OUT[cfg.outMode] ?? cfg.outMode}{duration ? ` · ${duration}` : ''}{m.club ? ` · ${m.club.name}` : ''}
            </p>
          </div>
        </header>

        <div className="space-y-8 p-6 sm:p-8">
          {/* Teams */}
          <div className="grid gap-4 sm:grid-cols-2">
            {m.teams.map((t) => (
              <div key={t.id} className="rounded-md border-[3px] border-black p-3" style={{ background: `color-mix(in srgb, ${t.color} 22%, transparent)` }}>
                <p className="cl-display flex items-center gap-2 text-2xl" style={{ lineHeight: 1.1 }}>
                  <span className="size-4 rounded-sm border-2 border-black" style={{ background: t.color }} />
                  <span className="truncate">{t.name}</span>
                  {t.id === winner.id && <Trophy className="size-5 shrink-0" strokeWidth={3} />}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {t.players.map((p) => (
                    <span key={p.id} className="inline-flex items-center gap-2 rounded-md border-2 border-black bg-card py-1 pl-1 pr-2.5 text-sm font-black">
                      <PlayerAvatar name={p.name} image={p.image} guest={!p.userId} size={26} /> {p.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Díjak */}
          {awards.length > 0 && (
            <section>
              <h3 className="cl-display mb-3 text-2xl">Highlights</h3>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {awards.map(({ key, Icon, label, value, who }) => (
                  <div key={key} className="rounded-md border-[3px] border-black bg-secondary p-3" style={{ boxShadow: `4px 4px 0 ${who.team.color}` }}>
                    <p className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground"><Icon className="size-3.5" strokeWidth={3} /> {label}</p>
                    <p className="cl-display mt-1 text-4xl tabular-nums" style={{ lineHeight: 1 }}>{value}</p>
                    <p className="mt-2 flex items-center gap-2 text-sm font-black">
                      <PlayerAvatar name={who.p.name} image={who.p.image} guest={!who.p.userId} size={24} />
                      <span className="truncate">{who.p.name}</span>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Pódium */}
          {ranking.length >= 2 && (
            <section>
              <h3 className="cl-display mb-4 text-2xl">Leaderboard</h3>
              <Podium
                label="avg"
                entries={ranking.map((r) => ({
                  id: r.p.id,
                  name: r.p.name,
                  value: r.avg.toFixed(1),
                  color: r.team.color,
                  avatar: <PlayerAvatar name={r.p.name} image={r.p.image} guest={!r.p.userId} size={48} />,
                }))}
              />
            </section>
          )}

          {/* ELO */}
          <section>
            <h3 className="cl-display mb-3 text-2xl">ELO changes</h3>
            {eloRows.length === 0 ? (
              <p className="rounded-md border-[3px] border-dashed border-foreground/40 p-4 text-sm font-bold text-muted-foreground">
                This match was not ranked — it needs two teams with registered players (guests don't get an ELO).
              </p>
            ) : (
              <ol className="space-y-2">
                {eloRows.map((r, i) => (
                  <li key={r.p.id} className="flex items-center gap-3 rounded-md border-[3px] border-black bg-card px-3 py-2">
                    <span className="cl-display w-6 text-center text-lg text-muted-foreground">{i + 1}</span>
                    <PlayerAvatar name={r.p.name} image={r.p.image} guest={false} size={36} />
                    <span className="size-3 shrink-0 rounded-sm border-2 border-black" style={{ background: r.team.color }} />
                    <span className="min-w-0 flex-1 truncate font-black">{r.p.name}</span>
                    <span className="font-mono text-sm font-bold tabular-nums text-muted-foreground">{r.before} → <span className="text-foreground">{r.after}</span></span>
                    <span className={cn('w-14 rounded-sm border-2 border-black px-1.5 py-0.5 text-center font-mono text-sm font-black', r.delta > 0 ? 'bg-emerald-400 text-black' : r.delta < 0 ? 'bg-red-400 text-black' : 'bg-muted')}>
                      {r.delta > 0 ? '+' : ''}{r.delta}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* Klub top 5 */}
          {m.club && clubTop.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="cl-display text-2xl">{m.club.name} · Top 5</h3>
                <Link to="/clubs/$clubId" params={{ clubId: m.club.id }} className="font-mono text-xs font-black uppercase tracking-wider text-foreground underline">Full leaderboard</Link>
              </div>
              <ol className="space-y-2">
                {clubTop.map((r, i) => (
                  <li key={r.memberId} className={cn('flex items-center gap-3 rounded-md border-[3px] border-black px-3 py-2', inMatch.has(r.userId) ? 'bg-warning text-[#1F2937]' : 'bg-card')}>
                    <span className="cl-display w-6 text-center text-lg">{i + 1}</span>
                    <PlayerAvatar name={r.name} image={r.image} guest={false} size={32} />
                    <span className="min-w-0 flex-1 truncate font-black">{r.name}</span>
                    <span className="cl-display text-2xl tabular-nums">{r.elo}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={onClose} className="mt-box-sm mt-press bg-warning px-6 py-3 text-lg font-black uppercase text-[#1F2937]">View match</button>
            <Link to="/matches" className="mt-box-sm mt-press inline-flex items-center bg-card px-6 py-3 text-lg font-black uppercase text-foreground no-underline">All matches</Link>
          </div>
        </div>
      </div>
    </div>
  )
}