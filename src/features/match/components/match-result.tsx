import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronDown, ChevronsUp, Crosshair, Flame, Hexagon, TrendingUp, Trophy, X, Zap } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useClubLeaderboard } from '#/features/clubs/hooks/use-club-leaderboard'
import { onColor } from '#/features/clubs/lib/colors'
import { PASSES, type PassId } from '#/features/darts-pass/lib/passes'
import '../match.css'
import { useMatchRewards } from '../hooks/use-match-rewards'
import { useMatchXp } from '../hooks/use-match-xp'
import { ELO, type EloExplanation, type EloPart } from '../lib/elo'
import { matchLine } from '../lib/match-labels'
import { buildResult, type Person } from '../lib/match-result'
import type { MatchView } from '../lib/match-view'
import type { MatchStatsView } from '../lib/stats/engine'
import type { TurnRow } from '../lib/history'
import { PlayerAvatar } from './player-avatar'
import { Podium } from './podium'

interface Props {
  match: MatchView
  rows: TurnRow[]
  stats: MatchStatsView
  onClose: () => void
}

/** Előjeles szám egy tizedessel: +3.2 / −1.5. */
const fmt = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(1)}`

/** A meccs összegzése, amikor véget ér (és a "Result" gombra): győztes, kiemelések, ranglista, ELO-változások részletezéssel. */
export function MatchResult({ match: m, rows, stats, onClose }: Props) {
  const board = useClubLeaderboard(m.club?.id ?? null)
  const rewards = useMatchRewards(m.id, m.status === 'ENDED')
  const xp = useMatchXp(m.id, m.status === 'ENDED')
  const [eloOpen, setEloOpen] = useState(true)
  const [openRows, setOpenRows] = useState<Set<string>>(new Set())
  const toggleRow = (id: string) =>
    setOpenRows((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const r = buildResult(m, rows, stats)
  if (!r) return null
  const { winner, best } = r
  const inMatch = new Set(r.people.map((x) => x.p.userId).filter((u): u is string => !!u))
  const clubTop = (board.data ?? []).filter((x) => x.rated > 0).slice(0, 5)

  interface Award {
    key: string
    Icon: typeof Zap
    label: string
    value: string
    color: string
    name: string
    /** Játékos-díjnál a játékos (avatarral), csapat-díjnál nincs. */
    who?: Person
  }
  const player = (x: { person: Person } | null) => x && { color: x.person.team.color, name: x.person.p.name, who: x.person }
  const awards: Award[] = [
    best.average && { key: 'avg', Icon: TrendingUp, label: 'Best average', value: best.average.value.toFixed(1), ...player(best.average)! },
    best.highest && { key: 'high', Icon: Zap, label: 'Highest visit', value: String(best.highest.value), ...player(best.highest)! },
    best.maxes && { key: '180', Icon: Flame, label: 'Most 180s', value: `×${best.maxes.value}`, ...player(best.maxes)! },
    r.bestCheckout && { key: 'co', Icon: Crosshair, label: 'Best checkout', value: String(r.bestCheckout.score), ...player(r.bestCheckout)! },
    best.lead && { key: 'lead', Icon: ChevronsUp, label: 'Largest lead', value: `+${best.lead.value}`, color: best.lead.team.color, name: best.lead.team.name },
  ].filter((a): a is Award => !!a)

  /** A részletezés egy sorának felirata. */
  const partLabel = (part: EloPart, ex: EloExplanation, teamId: string): string => {
    const i = ex.info
    switch (part.key) {
      case 'match': {
        const other = m.teams.length === 2 ? m.teams.find((t) => t.id !== teamId) : undefined
        return `${ex.won ? 'Won' : 'Lost'} the match${other ? ` vs ${other.name}` : ''}`
      }
      case 'legs':
        return `Legs: ${i.legsWon} of ${i.legsPlayed} won`
      case 'average':
        return `Average ${i.avg.toFixed(1)} · team ${i.teamAvg.toFixed(1)}`
      case 'checkouts':
        return `Checkouts: ${i.checkouts} of ${i.teamCheckouts}`
      case 'newbie':
        return `New player bonus ×${ELO.NEWBIE_FACTOR}`
      case 'floor':
        return `Minimum rating (${ELO.FLOOR})`
      case 'shield':
        return 'ELO Shield: loss cancelled'
      default:
        return 'Rounding'
    }
  }
  /** A kis tételeket (átlag, kiszállás, leg) elrejtjük, ha nem hoztak semmit. */
  const visibleParts = (ex: EloExplanation) => ex.parts.filter((p) => p.key === 'match' || Math.abs(p.value) >= 0.05)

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
                  <span className="cl-display text-4xl tabular-nums" style={{ color: t.color }}>{r.mainScore[t.id] ?? 0}</span>
                </span>
              ))}
              <span className="ml-1 font-mono text-[11px] font-black uppercase tracking-wider text-white/60">{r.unit}</span>
            </div>
            <p className="font-mono text-xs font-black uppercase tracking-wider">
              {matchLine(m)}{r.duration ? ` · ${r.duration}` : ''}{m.club ? ` · ${m.club.name}` : ''}
            </p>
          </div>
        </header>

        <div className="space-y-8 p-6 sm:p-8">
          {/* Csapatok (a kifizetett Wolfram a csapat fejlécében és a játékosoknál) */}
          <div className="grid gap-4 sm:grid-cols-2">
            {m.teams.map((t) => {
              const paid = rewards.data ?? {}
              const teamReward = Math.max(0, ...t.players.map((p) => paid[p.id] ?? 0))
              return (
                <div key={t.id} className="rounded-md border-[3px] border-black p-3" style={{ background: `color-mix(in srgb, ${t.color} 22%, transparent)` }}>
                  <p className="cl-display flex items-center gap-2 text-2xl" style={{ lineHeight: 1.1 }}>
                    <span className="size-4 rounded-sm border-2 border-black" style={{ background: t.color }} />
                    <span className="truncate">{t.name}</span>
                    {t.id === winner.id && <Trophy className="size-5 shrink-0" strokeWidth={3} />}
                    {teamReward > 0 && (
                      <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-sm border-2 border-black bg-warning px-2 py-0.5 font-mono text-sm font-black text-[#1F2937]">
                        <Hexagon className="size-3.5" strokeWidth={3} /> +{teamReward} W
                      </span>
                    )}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {t.players.map((p) => (
                      <span key={p.id} className="inline-flex items-center gap-2 rounded-md border-2 border-black bg-card py-1 pl-1 pr-2.5 text-sm font-black">
                        <PlayerAvatar name={p.name} image={p.image} userId={p.userId} guest={!p.userId} size={26} /> {p.name}
                        {paid[p.id] ? <span className="font-mono text-xs font-black text-amber-600">+{paid[p.id]} W</span> : null}
                        {(xp.data?.[p.id] ?? []).map((x) => (
                          <span key={x.passId} title={`${PASSES[x.passId as PassId]?.name ?? 'Pass'} XP`} className="inline-flex items-center gap-1 font-mono text-xs font-black text-sky-600">
                            +{x.xp} XP
                            {x.bonus > 0 && <span className="inline-flex items-center gap-0.5 rounded-sm border-2 border-black bg-warning px-1 text-[10px] text-[#1F2937]" title="XP Boost bonus"><Zap className="size-3" strokeWidth={3} fill="currentColor" />+{x.bonus}</span>}
                          </span>
                        ))}
                      </span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
          {rewards.data && Object.keys(rewards.data).length === 0 && (
            <p className="-mt-4 rounded-md border-[3px] border-dashed border-foreground/40 p-3 text-sm font-bold text-muted-foreground">
              No Wolfram was paid for this match: only ranked matches pay (two teams with registered players).
            </p>
          )}

          {/* Díjak */}
          {awards.length > 0 && (
            <section>
              <h3 className="cl-display mb-3 text-2xl">Highlights</h3>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))]">
                {awards.map(({ key, Icon, label, value, color, name, who }) => (
                  <div key={key} className="rounded-md border-[3px] border-black bg-secondary p-3" style={{ boxShadow: `4px 4px 0 ${color}` }}>
                    <p className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground"><Icon className="size-3.5" strokeWidth={3} /> {label}</p>
                    <p className="cl-display mt-1 text-4xl tabular-nums" style={{ lineHeight: 1 }}>{value}</p>
                    <p className="mt-2 flex items-center gap-2 text-sm font-black">
                      {who ? (
                        <PlayerAvatar name={who.p.name} image={who.p.image} userId={who.p.userId} guest={!who.p.userId} size={24} />
                      ) : (
                        <span className="size-6 shrink-0 rounded-sm border-2 border-black" style={{ background: color }} />
                      )}
                      <span className="truncate">{name}</span>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Pódium: a meccsen mért átlag szerint */}
          {r.ranking.length >= 2 && (
            <section>
              <h3 className="cl-display mb-4 text-2xl">Leaderboard</h3>
              <Podium
                label="avg"
                entries={r.ranking.map(({ person, avg }) => ({
                  id: person.p.id,
                  name: person.p.name,
                  value: avg.toFixed(1),
                  color: person.team.color,
                  avatar: <PlayerAvatar name={person.p.name} image={person.p.image} userId={person.p.userId} guest={!person.p.userId} size={48} />,
                }))}
              />
            </section>
          )}

          {/* ELO */}
          <section>
            <button type="button" onClick={() => setEloOpen((o) => !o)} aria-expanded={eloOpen} className="mb-3 flex w-full items-center justify-between gap-3 text-left">
              <h3 className="cl-display text-2xl">ELO changes</h3>
              <ChevronDown className={cn('size-6 shrink-0 transition-transform', eloOpen && 'rotate-180')} strokeWidth={3} />
            </button>
            {eloOpen &&
              (r.eloRows.length === 0 ? (
                <p className="rounded-md border-[3px] border-dashed border-foreground/40 p-4 text-sm font-bold text-muted-foreground">
                  This match was not ranked — it needs two teams with registered players (guests don't get an ELO).
                </p>
              ) : (
                <ol className="space-y-2">
                  {r.eloRows.map(({ person, before, after, delta }, i) => {
                    const { p, team } = person
                    const ex = r.explained.get(p.id)
                    const open = !!ex && openRows.has(p.id)
                    return (
                      <li key={p.id} className="rounded-md border-[3px] border-black bg-card">
                        <button type="button" disabled={!ex} aria-expanded={open} onClick={() => toggleRow(p.id)} className="flex w-full items-center gap-3 px-3 py-2 text-left">
                          <span className="cl-display w-6 text-center text-lg text-muted-foreground">{i + 1}</span>
                          <PlayerAvatar name={p.name} image={p.image} userId={p.userId} guest={false} size={36} />
                          <span className="size-3 shrink-0 rounded-sm border-2 border-black" style={{ background: team.color }} />
                          <span className="min-w-0 flex-1 truncate font-black">{p.name}</span>
                          <span className="font-mono text-sm font-bold tabular-nums text-muted-foreground">{before} → <span className="text-foreground">{after}</span></span>
                          <span className={cn('w-14 rounded-sm border-2 border-black px-1.5 py-0.5 text-center font-mono text-sm font-black', delta > 0 ? 'bg-emerald-400 text-black' : delta < 0 ? 'bg-red-400 text-black' : 'bg-muted')}>
                            {delta > 0 ? '+' : ''}{delta}
                          </span>
                          {ex && <ChevronDown className={cn('size-5 shrink-0 transition-transform', open && 'rotate-180')} strokeWidth={3} />}
                        </button>

                        {open && ex && (
                          <ul className="space-y-1.5 border-t-2 border-dashed border-black/40 px-3 py-3">
                            {visibleParts(ex).map((part) => (
                              <li key={part.key} className="flex items-center justify-between gap-3 text-sm font-bold">
                                <span className="min-w-0 truncate">{partLabel(part, ex, team.id)}</span>
                                <span className={cn('shrink-0 rounded-sm border-2 border-black px-1.5 py-0.5 font-mono text-xs font-black tabular-nums', part.value > 0.05 ? 'bg-emerald-400 text-black' : part.value < -0.05 ? 'bg-red-400 text-black' : 'bg-muted')}>
                                  {fmt(part.value)}
                                </span>
                              </li>
                            ))}
                            <li className="flex items-center justify-between gap-3 border-t-2 border-black pt-2 font-black">
                              <span>Total</span>
                              <span className="font-mono tabular-nums">{before} → {after} ({delta > 0 ? '+' : ''}{delta})</span>
                            </li>
                          </ul>
                        )}
                      </li>
                    )
                  })}
                </ol>
              ))}
          </section>

          {/* Klub top 5 */}
          {m.club && clubTop.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="cl-display text-2xl">{m.club.name} · Top 5</h3>
                <Link to="/clubs/$clubId" params={{ clubId: m.club.id }} className="font-mono text-xs font-black uppercase tracking-wider text-foreground underline">Full leaderboard</Link>
              </div>
              <ol className="space-y-2">
                {clubTop.map((x, i) => (
                  <li key={x.memberId} className={cn('flex items-center gap-3 rounded-md border-[3px] border-black px-3 py-2', inMatch.has(x.userId) ? 'bg-warning text-[#1F2937]' : 'bg-card')}>
                    <span className="cl-display w-6 text-center text-lg">{i + 1}</span>
                    <PlayerAvatar name={x.name} image={x.image} userId={x.userId} guest={false} size={32} />
                    <span className="min-w-0 flex-1 truncate font-black">{x.name}</span>
                    <span className="cl-display text-2xl tabular-nums">{x.elo}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={onClose} className="mt-box-sm mt-press bg-warning px-6 py-3 text-lg font-black uppercase text-[#1F2937]">View match</button>
            <Link to="/match" className="mt-box-sm mt-press inline-flex items-center bg-card px-6 py-3 text-lg font-black uppercase text-foreground no-underline">All matches</Link>
          </div>
        </div>
      </div>
    </div>
  )
}