import { Dices, RefreshCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { Dialog } from '#/features/match/components/dialog'
import type { MatchStatsView } from '#/features/match/lib/stats/engine'
import type { MatchView } from '#/features/match/lib/match-view'
import { cn } from '#/lib/utils'
import { useMatchSimulation } from '../hooks/use-match-simulation'
import type { MatchSimulation } from '../services/get-simulation.service'

type Sample = NonNullable<MatchSimulation['sample']>
type SampleLeg = Sample['legs'][number]

const pct = (x: number) => `${Math.round(x * 100)}%`
const initials = (name: string) => name.split(/\s+/).map((w) => w.at(0) ?? '').join('').slice(0, 2).toUpperCase() || '?'

/** A maradék a körök után (bust: a kör pontja 0, a maradék nem változik); az elején a kezdőpontszám. */
const remainingAfter = (scores: readonly number[], start: number): number[] => {
  const out = [start]
  for (const s of scores) out.push(Math.max(0, (out.at(-1) ?? start) - s))
  return out
}

interface ChartProps {
  leg: SampleLeg
  start: number
  colors: [string, string]
}

/** Egy leg: a maradék pontszám körről körre, a két oldal vonala (a kiszálló kör 0-ra ér). */
function LegChart({ leg, start, colors }: ChartProps) {
  const W = 560
  const H = 240
  const pad = { l: 40, r: 16, t: 14, b: 26 }
  const series = [remainingAfter(leg.a.scores, start), remainingAfter(leg.b.scores, start)]
  const maxX = Math.max(1, ...series.map((s) => s.length - 1))
  const x = (k: number) => pad.l + (k / maxX) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / start) * (H - pad.t - pad.b)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(start * t))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Remaining score by visit" className="block w-full text-foreground">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="currentColor" strokeOpacity={0.12} />
          <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="fill-current font-mono text-[11px] font-bold opacity-60">{t}</text>
        </g>
      ))}
      {Array.from({ length: maxX + 1 }, (_, k) => (k % Math.max(1, Math.ceil(maxX / 12)) === 0 ? k : null)).map((k) =>
        k === null ? null : <text key={k} x={x(k)} y={H - 8} textAnchor="middle" className="fill-current font-mono text-[11px] font-bold opacity-60">{k}</text>,
      )}
      {series.map((s, i) => (
        <g key={i}>
          <polyline fill="none" stroke={colors[i]} strokeWidth={3} strokeLinejoin="round" points={s.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} />
          {s.map((v, k) => (k === 0 ? null : <circle key={k} cx={x(k)} cy={y(v)} r={v === 0 ? 6 : 3} fill={colors[i]} stroke={v === 0 ? 'currentColor' : 'none'} strokeWidth={2} />))}
        </g>
      ))}
    </svg>
  )
}

interface Actual {
  average: number | null
  highestVisit: number | null
  bestCheckout: number | null
  darts: number | null
}

/** A tényleges adatok egy játékosra (a már eldobott körökből), ha vannak. */
function actualOf(playerId: string, match: MatchView, stats: MatchStatsView): Actual | null {
  const turns = match.turns.filter((t) => t.playerId === playerId && !t.forced)
  if (turns.length === 0) return null
  const p = (stats.players as Record<string, MatchStatsView['players'][string] | undefined>)[playerId]
  return {
    average: p ? p.average : null,
    highestVisit: Math.max(0, ...turns.map((t) => t.score)),
    bestCheckout: p ? p.checkout.best : null,
    darts: p ? p.darts.darts : null,
  }
}

const cell = (v: number | null, digits = 0) => (v === null ? '–' : v.toFixed(digits))

/** A tényleges adatok legenként és játékosonként (a körökből újraszámolva: egy leg a kiszálló körrel ér véget). */
interface LegActual {
  points: number
  darts: number
  maxVisit: number
  checkout: number | null
}

function actualLegs(match: MatchView, start: number): Map<string, LegActual>[] {
  const legs: Map<string, LegActual>[] = [new Map()]
  const scored = new Map<string, number>()
  for (const t of match.turns) {
    const legNo = legs.length
    const cur = legs[legNo - 1]
    const a = cur.get(t.playerId) ?? { points: 0, darts: 0, maxVisit: 0, checkout: null }
    const key = `${legNo}:${t.teamId}`
    const before = Math.max(0, start - (scored.get(key) ?? 0))
    scored.set(key, (scored.get(key) ?? 0) + t.score)
    a.points += t.score
    a.darts += t.dartsThrown
    if (!t.forced && t.score > a.maxVisit) a.maxVisit = t.score
    const finished = start - (scored.get(key) ?? 0) <= 0
    if (finished) a.checkout = before
    cur.set(t.playerId, a)
    if (finished) legs.push(new Map())
  }
  return legs
}

/** Az egész meccs: a két oldal körönkénti pontjai egymás után, a legek függőleges vonallal elválasztva. */
function MatchChart({ sample, colors }: { sample: Sample; colors: [string, string] }) {
  const W = 560
  const H = 220
  const pad = { l: 34, r: 12, t: 16, b: 26 }
  const spans = sample.legs.map((l) => Math.max(l.a.scores.length, l.b.scores.length))
  const total = Math.max(1, spans.reduce((a, v) => a + v, 0))
  const x = (k: number) => pad.l + (k / total) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / 180) * (H - pad.t - pad.b)
  let offset = 0
  const marks = sample.legs.map((l, i) => {
    const o = offset
    offset += spans[i] ?? 0
    return { o, span: spans[i] ?? 0, l, i }
  })
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Visit scores across the match" className="block w-full text-foreground">
      {[0, 60, 100, 140, 180].map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="currentColor" strokeOpacity={0.12} />
          <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="fill-current font-mono text-[11px] font-bold opacity-60">{t}</text>
        </g>
      ))}
      {marks.map(({ o, span, l, i }) => (
        <g key={i}>
          <line x1={x(o)} x2={x(o)} y1={pad.t - 6} y2={H - pad.b} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="3 3" />
          <text x={x(o + span / 2)} y={H - 8} textAnchor="middle" className="fill-current font-mono text-[11px] font-black">L{i + 1}</text>
          {([l.a.scores, l.b.scores] as const).map((scores, side) => (
            <g key={side}>
              <polyline fill="none" stroke={colors[side]} strokeWidth={2} strokeOpacity={0.9} points={scores.map((v, k) => `${x(o + k + 0.5).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} />
              {scores.map((v, k) => <circle key={k} cx={x(o + k + 0.5)} cy={y(v)} r={2.5} fill={colors[side]} />)}
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}

interface Props {
  matchId: string
  match: MatchView
  stats: MatchStatsView
  onClose: () => void
}

/** A meccs szimulált lefutása: a leg-ek körről körre, a becsült statisztikák és (ha már vannak dobások) az összevetés a tényleges adatokkal. */
export function SimulationDialog({ matchId, match, stats, onClose }: Props) {
  const [variant, setVariant] = useState(0)
  /** -1: az egész meccs; különben a leg sorszáma (0-tól). */
  const [legIdx, setLegIdx] = useState(-1)
  const { data, isPending, isFetching, error } = useMatchSimulation(matchId, variant, true)
  const sample = data?.sample ?? null

  const roster = useMemo(() => (data ? data.teams.flatMap((t, ti) => t.players.map((p) => ({ ...p, team: ti, teamName: t.name }))) : []), [data])
  const leg = sample && legIdx >= 0 ? (sample.legs.at(Math.min(legIdx, sample.legs.length - 1)) ?? null) : null
  const actualByLeg = useMemo(() => (data ? actualLegs(match, data.startingScore) : []), [data, match])
  const colors: [string, string] = [data?.teams.at(0)?.color ?? '#2DD4BF', data?.teams.at(1)?.color ?? '#F59E0B']
  const teamA = data?.teams.at(0)
  const teamB = data?.teams.at(1)

  return (
    <Dialog title="Match simulation" onClose={onClose} tone="bg-warning text-[#1F2937]" wide>
      <div className="max-h-[80vh] space-y-5 overflow-y-auto p-5">
        {isPending ? (
          <PageSpinner />
        ) : error ? (
          <p className="font-bold text-muted-foreground">{error.message}</p>
        ) : !data.available || !sample || !teamA || !teamB ? (
          <p className="font-bold text-muted-foreground">{data.reason ?? 'No simulation for this match.'}</p>
        ) : (
          <>
            <div className="mt-box bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-2xl font-black uppercase" style={{ color: colors[0] }}>{teamA.name}</span>
                  <span className="mt-box-sm bg-background px-4 py-1 font-mono text-3xl font-black tabular-nums">{sample.score[0]} – {sample.score[1]}</span>
                  <span className="text-2xl font-black uppercase" style={{ color: colors[1] }}>{teamB.name}</span>
                </div>
                <button type="button" disabled={isFetching} onClick={() => { setVariant((v) => v + 1) }} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-3 py-2 text-sm font-black uppercase disabled:opacity-60">
                  <RefreshCw className={cn('size-4', isFetching && 'animate-spin')} strokeWidth={3} /> New simulation
                </button>
              </div>
              <p className="mt-2 text-sm font-bold text-muted-foreground">
                {data.variant === 0 ? 'The most typical way this match could go' : `A random alternative run (#${data.variant})`}, visit by visit, picked from {400} simulated matches based on the players’ recent matches.
                {data.winChance && <> {teamA.name} win chance: <b className="text-foreground">{pct(data.winChance.p)}</b> (90% range {pct(data.winChance.low)}–{pct(data.winChance.high)}).</>}
              </p>
            </div>

            {data.scores.length > 0 && (
              <p className="font-mono text-xs font-black uppercase text-muted-foreground">
                Most likely scores: {data.scores.map((s) => `${s.a}–${s.b} (${pct(s.share)})`).join(' · ')}
              </p>
            )}

            <div className="flex flex-wrap gap-2" role="tablist">
              <button type="button" role="tab" aria-selected={legIdx === -1} onClick={() => setLegIdx(-1)} className={cn('mt-box-sm mt-press px-3 py-2 font-black uppercase', legIdx === -1 ? 'bg-warning text-[#1F2937]' : 'bg-card')}>
                Match
              </button>
              {sample.legs.map((l, i) => (
                <button key={i} type="button" role="tab" aria-selected={i === legIdx} onClick={() => setLegIdx(i)} className={cn('mt-box-sm mt-press px-3 py-2 font-black uppercase', i === legIdx ? 'bg-warning text-[#1F2937]' : 'bg-card')}>
                  Leg {i + 1} <span className="ml-1 inline-block size-2.5 rounded-full border border-black align-middle" style={{ background: colors[l.winner] }} />
                </button>
              ))}
            </div>

            {leg ? (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
              <div className="mt-box bg-card p-4">
                <p className="mb-2 font-mono text-xs font-black uppercase tracking-wider text-muted-foreground">
                  Leg {legIdx + 1} · {data.teams[leg.winner]?.name} wins{leg.starter === 0 ? ` · ${teamA.name} start` : ` · ${teamB.name} start`} · checkout {leg.finish}
                </p>
                <div className="mt-box-sm bg-background p-2"><LegChart leg={leg} start={data.startingScore} colors={colors} /></div>
                <div className="mt-2 flex flex-wrap gap-3 font-mono text-xs font-black uppercase">
                  {data.teams.map((t, i) => <span key={t.id} className="inline-flex items-center gap-1.5"><span className="inline-block h-1.5 w-5 rounded-sm" style={{ background: colors[i] }} /> {t.name}</span>)}
                </div>
              </div>

              <div className="mt-box bg-card p-4">
                <p className="mb-2 font-mono text-xs font-black uppercase tracking-wider text-muted-foreground">Visits</p>
                <table className="w-full font-mono text-sm tabular-nums">
                  <thead>
                    <tr className="text-left text-xs uppercase text-muted-foreground"><th className="pb-1">#</th><th>{teamA.name}</th><th>{teamB.name}</th></tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: Math.max(leg.a.scores.length, leg.b.scores.length) }, (_, k) => {
                      const who = (side: 'a' | 'b') => {
                        const idx = leg[side].who.at(k)
                        return idx === undefined || data.teams[side === 'a' ? 0 : 1]?.players.length === 1 ? '' : ` ${initials(data.teams[side === 'a' ? 0 : 1]?.players.at(idx)?.name ?? '')}`
                      }
                      return (
                        <tr key={k} className="border-t border-border">
                          <td className="py-0.5 text-muted-foreground">{k + 1}</td>
                          <td className="font-black">{leg.a.scores.at(k) ?? ''}<span className="text-xs text-muted-foreground">{leg.a.scores.at(k) === undefined ? '' : who('a')}</span></td>
                          <td className="font-black">{leg.b.scores.at(k) ?? ''}<span className="text-xs text-muted-foreground">{leg.b.scores.at(k) === undefined ? '' : who('b')}</span></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            ) : (
              <div className="mt-box bg-card p-4">
                <p className="mb-2 font-mono text-xs font-black uppercase tracking-wider text-muted-foreground">Every visit of the match · {sample.legs.map((l, i) => `L${i + 1}: ${data.teams[l.winner]?.name}`).join(' · ')}</p>
                <div className="mt-box-sm bg-background p-2"><MatchChart sample={sample} colors={colors} /></div>
                <div className="mt-2 flex flex-wrap gap-3 font-mono text-xs font-black uppercase">
                  {data.teams.map((t, i) => <span key={t.id} className="inline-flex items-center gap-1.5"><span className="inline-block h-1.5 w-5 rounded-sm" style={{ background: colors[i] }} /> {t.name}</span>)}
                </div>
              </div>
            )}

            <div className="mt-box bg-card p-4">
              <p className="mb-2 font-mono text-xs font-black uppercase tracking-wider text-muted-foreground">
                {leg ? `Leg ${legIdx + 1} stats (this simulated leg)` : 'Expected match stats (median, 10–90% range)'}
                {(leg ? actualByLeg.at(legIdx)?.size : match.turns.length) ? ' vs actual' : ''}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[36rem] text-left font-mono text-sm tabular-nums">
                  <thead>
                    <tr className="text-xs uppercase text-muted-foreground"><th className="pb-1">Player</th><th>Avg</th><th>Best visit</th><th>{leg ? 'Checkout' : 'Best checkout'}</th><th>Darts</th></tr>
                  </thead>
                  <tbody>
                    {roster.map((p, slot) => {
                      const idx = data.teams.at(p.team)?.players.findIndex((x) => x.id === p.id) ?? 0
                      const colorDot = <span className="mr-2 inline-block size-2.5 rounded-full" style={{ background: colors[p.team] }} />
                      if (leg) {
                        const side = p.team === 0 ? leg.a : leg.b
                        let points = 0
                        let darts = 0
                        let best = 0
                        side.who.forEach((w, k) => {
                          if (w !== idx) return
                          points += side.scores.at(k) ?? 0
                          darts += side.darts.at(k) ?? 0
                          best = Math.max(best, side.scores.at(k) ?? 0)
                        })
                        const checkout = leg.winner === p.team && side.who.at(-1) === idx ? leg.finish : null
                        const act = actualByLeg.at(legIdx)?.get(p.id)
                        return (
                          <tr key={p.id} className="border-t border-border align-top">
                            <td className="py-1.5 font-sans font-black">{colorDot}{p.name}</td>
                            <td>{darts > 0 ? ((points * 3) / darts).toFixed(1) : '–'}{act && <div className="text-xs text-muted-foreground">{act.darts > 0 ? ((act.points * 3) / act.darts).toFixed(1) : '–'}</div>}</td>
                            <td>{best}{act && <div className="text-xs text-muted-foreground">{act.maxVisit}</div>}</td>
                            <td>{checkout ?? '–'}{act && <div className="text-xs text-muted-foreground">{act.checkout ?? '–'}</div>}</td>
                            <td>{darts}{act && <div className="text-xs text-muted-foreground">{act.darts}</div>}</td>
                          </tr>
                        )
                      }
                      const e = data.expected.at(slot)
                      const actual = actualOf(p.id, match, stats)
                      const show = (v: [number, number, number] | undefined, digits = 0) => (v ? `${v[1].toFixed(digits)} (${v[0].toFixed(digits)}–${v[2].toFixed(digits)})` : '–')
                      return (
                        <tr key={p.id} className="border-t border-border align-top">
                          <td className="py-1.5 font-sans font-black">{colorDot}{p.name}</td>
                          <td>{show(e?.average, 1)}{actual && <div className="text-xs text-muted-foreground">{cell(actual.average, 1)}</div>}</td>
                          <td>{show(e?.highestVisit)}{actual && <div className="text-xs text-muted-foreground">{cell(actual.highestVisit)}</div>}</td>
                          <td>{show(e?.bestCheckout)}{actual && <div className="text-xs text-muted-foreground">{actual.bestCheckout && actual.bestCheckout > 0 ? actual.bestCheckout : '–'}</div>}</td>
                          <td>{show(e?.darts)}{actual && <div className="text-xs text-muted-foreground">{cell(actual.darts)}</div>}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs font-bold text-muted-foreground">
                {leg ? 'Grey lines: what the players actually threw in this leg (if it has been played).' : 'Grey lines: what the players actually have so far.'}
              </p>
            </div>
          </>
        )}
      </div>
    </Dialog>
  )
}

/** A match oldal felső gombja. */
export function SimulationButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-3 py-2 text-sm font-black uppercase text-foreground">
      <Dices className="size-4" strokeWidth={3} /> Simulation
    </button>
  )
}
