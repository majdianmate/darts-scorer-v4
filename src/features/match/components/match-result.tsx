import { Link } from '@tanstack/react-router'
import { ChevronDown, Crosshair, Crown, Flame, TrendingUp, Trophy, X, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Fragment, useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { PlayerAvatar } from '#/components/player-avatar'
import { onColor } from '#/features/clubs/lib/colors'
import { PASSES, isPassId } from '#/features/darts-pass/lib/passes'
import '../match.css'
import { useMatchRewards } from '../hooks/use-match-rewards'
import { useMatchXp } from '../hooks/use-match-xp'
import { ELO } from '../lib/elo'
import type { EloExplanation, EloPart } from '../lib/elo'
import type { TurnRow } from '../lib/history'
import { matchLine } from '../lib/match-labels'
import { buildResult } from '../lib/match-result'
import type { ResultData } from '../lib/match-result'
import type { PlayerXp } from '../lib/match-xp'
import type { MatchView } from '../lib/match-view'
import type { MatchStatsView } from '../lib/stats/engine'

/* ───────────────────────── Stílus ("mr-" előtag, a meccsoldal nyelvén) ───────────────────────── */

const STYLE = `
.mr { --mr-ink: var(--mt-ink, #1F2937); --mr-soft: color-mix(in srgb, var(--foreground) 6%, var(--background)); --mr-line: color-mix(in srgb, var(--foreground) 22%, transparent);
  position: relative; width: 100%; max-width: 56rem; margin-inline: auto; overflow: hidden; border: 3px solid var(--mr-ink); box-shadow: 8px 8px 0 var(--mr-ink);
  background: var(--background); color: var(--foreground); font-size: 13px; }
.mr-d { font-family: 'Archivo Variable', 'Archivo Black', 'Arial Black', Impact, sans-serif; font-style: italic; font-weight: 900; font-stretch: 125%; letter-spacing: -0.03em; text-transform: uppercase; line-height: .85; }
.mr-mono { font-family: ui-monospace, 'JetBrains Mono', 'SFMono-Regular', monospace; font-size: 10px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
.mr-muted { color: var(--muted-foreground); }

.mr-hero { position: relative; overflow: hidden; padding: 22px 22px 24px; background-color: var(--hero-bg); color: var(--hero-ink); border-bottom: 3px solid var(--mr-ink);
  background-image: linear-gradient(rgba(31,41,55,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(31,41,55,.12) 1px, transparent 1px); background-size: 28px 28px; }
.mr-dia { position: absolute; width: 14px; height: 14px; transform: rotate(45deg); border: 3px solid var(--hero-ink); pointer-events: none; }
.mr-close { position: absolute; top: 12px; right: 12px; z-index: 2; display: grid; place-items: center; width: 40px; height: 40px; border: 3px solid var(--mr-ink); box-shadow: 3px 3px 0 var(--mr-ink); background: var(--background); color: var(--foreground); cursor: pointer; transition: transform .1s, box-shadow .1s; }
.mr-close:hover { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--mr-ink); }
.mr-hero-row { position: relative; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 18px; }
.mr-sticker { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 14px; padding: 4px 12px; font-size: 13px; letter-spacing: .02em; transform: rotate(-3deg); background: var(--hero-ink); color: var(--hero-bg); box-shadow: 3px 3px 0 var(--hero-shadow); }
.mr-hero-name { margin: 0; font-size: clamp(2.2rem, 7vw, 3.6rem); max-width: 14ch; overflow-wrap: anywhere; }
.mr-hero-meta { margin: 14px 0 0; max-width: 40ch; }
.mr-scores { display: flex; align-items: flex-end; gap: 14px; }
.mr-big { font-size: clamp(4.5rem, 16vw, 7.5rem); line-height: .8; letter-spacing: -.05em; animation: mr-pop .6s cubic-bezier(.2, 1.5, .4, 1) both; }
.mr-big--solid { color: var(--hero-ink); text-shadow: 6px 6px 0 var(--hero-shadow); }
.mr-big--ghost { color: transparent; -webkit-text-stroke: 3px var(--hero-ink); font-size: clamp(3.5rem, 12vw, 5.5rem); animation-delay: .12s; }

.mr-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 9px 22px; background: #1F2937; color: #fff; border-bottom: 3px solid var(--mr-ink); }
.mr-strip .mr-muted { color: #9AA4B8; }
.mr-pips { display: flex; gap: 12px; padding: 0 4px; }
.mr-pip { display: block; width: 16px; height: 16px; transform: rotate(45deg); border: 3px solid; }
.mr-strip-end { margin-left: auto; }

.mr-band { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); }
.mr-panel { padding: 14px 18px; }
.mr-panel + .mr-panel { border-left: 3px solid var(--mr-ink); }
.mr-panel-title { margin: 0 0 8px; color: var(--muted-foreground); }
.mr-hl { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px dashed var(--mr-line); }
.mr-hl:last-child { border-bottom: 0; }
.mr-hl-main { flex: 1; min-width: 0; }
.mr-hl-value { margin-top: 5px; font-size: 26px; }
.mr-hl-who { display: flex; align-items: center; gap: 8px; min-width: 0; font-weight: 700; }
.mr-hl-who > span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mr-ic { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border: 3px solid var(--mr-ink); box-shadow: 2px 2px 0 var(--mr-ink); }

.mr-pod { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; align-items: end; height: 178px; }
.mr-pod-col { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; text-align: center; }
.mr-pod-who { display: flex; flex-direction: column; align-items: center; gap: 5px; margin-bottom: 6px; max-width: 100%; font-weight: 700; }
.mr-pod-who > span:nth-child(2) { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mr-pod-step { display: grid; place-items: center; width: 100%; border: 3px solid var(--mr-ink); border-bottom: 0; transform-origin: bottom; animation: mr-rise .6s cubic-bezier(.2, 1.2, .4, 1) both; }

.mr-av { position: relative; display: inline-flex; flex: none; }
.mr-crown { position: absolute; top: -15px; left: 2px; z-index: 1; width: 17px; height: 17px; color: #F59E0B; }

.mr-cols, .mr-row { display: grid; grid-template-columns: minmax(0, 1.7fr) repeat(5, minmax(0, .7fr)) 76px; gap: 6px; align-items: center; padding: 9px 14px; }
.mr-cols { background: var(--mr-soft); border-top: 3px solid var(--mr-ink); border-bottom: 3px solid var(--mr-ink); color: var(--muted-foreground); }
.mr-num { text-align: right; font-variant-numeric: tabular-nums; }
.mr-row { width: 100%; border: 0; border-bottom: 1px dashed var(--mr-line); background: transparent; color: inherit; font: inherit; text-align: left; cursor: default; animation: mr-slide .35s ease both; transition: background .1s, transform .1s; }
button.mr-row { cursor: pointer; }
button.mr-row:hover { background: var(--mr-soft); transform: translateX(3px); }
button.mr-row:focus-visible { outline: 3px solid var(--turquoise); outline-offset: -3px; }
.mr-name { display: flex; align-items: center; gap: 9px; min-width: 0; font-weight: 700; }
.mr-name > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mr-avgbar { display: block; height: 4px; margin: 3px 0 0 auto; border: 1px solid var(--mr-ink); }
.mr-chip { display: flex; align-items: center; justify-content: center; gap: 2px; padding: 1px 4px; border: 3px solid var(--mr-ink); box-shadow: 2px 2px 0 var(--mr-ink); font-family: ui-monospace, monospace; font-size: 12px; font-weight: 700; color: #1F2937; }
.mr-chip[data-s='up'] { background: #6EE7B7; }
.mr-chip[data-s='down'] { background: #FCA5A5; }
.mr-chip[data-s='flat'] { background: var(--mr-soft); color: var(--foreground); }
.mr-chip svg { width: 11px; height: 11px; transition: transform .15s; }
.mr-row[aria-expanded='true'] .mr-chip svg { transform: rotate(180deg); }

.mr-detail { padding: 12px 14px 16px 52px; background: var(--mr-soft); border-bottom: 3px solid var(--mr-ink); }
.mr-line { display: grid; grid-template-columns: minmax(0, 1fr) 100px 56px; gap: 10px; align-items: center; padding: 3px 0; font-size: 12px; font-weight: 600; }
.mr-bar { position: relative; height: 10px; border: 2px solid var(--mr-ink); }
.mr-bar i { position: absolute; top: 0; bottom: 0; }
.mr-bar i[data-s='up'] { left: 50%; background: #6EE7B7; }
.mr-bar i[data-s='down'] { right: 50%; background: #FCA5A5; }
.mr-bar b { position: absolute; top: 0; bottom: 0; left: 50%; width: 2px; background: var(--mr-ink); }
.mr-total { margin-top: 6px; padding-top: 8px; border-top: 3px solid var(--mr-ink); font-weight: 800; }
.mr-note { margin: 0; padding: 12px 18px; border-bottom: 1px dashed var(--mr-line); color: var(--muted-foreground); font-weight: 600; }

.mr-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 16px 18px; border-top: 3px solid var(--mr-ink); }
.mr-foot-aside { margin-left: auto; }
.mr-link { color: var(--foreground); text-decoration: underline; text-underline-offset: 3px; }
.mr-btn { display: inline-flex; align-items: center; padding: 9px 18px; border: 3px solid var(--mr-ink); box-shadow: 4px 4px 0 var(--mr-ink); background: var(--background); color: var(--foreground); font-family: 'Archivo Variable', 'Arial Black', sans-serif; font-style: italic; font-weight: 900; font-stretch: 125%; font-size: 12px; text-transform: uppercase; text-decoration: none; cursor: pointer; transition: transform .1s, box-shadow .1s; }
.mr-btn:hover { transform: translate(2px, 2px); box-shadow: 2px 2px 0 var(--mr-ink); }
.mr-btn--accent { background: var(--orange, #F59E0B); color: #1F2937; }

@keyframes mr-pop { from { transform: scale(.4) rotate(-8deg); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes mr-slide { from { transform: translateX(-14px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes mr-rise { from { transform: scaleY(0); } to { transform: scaleY(1); } }
@media (prefers-reduced-motion: reduce) { .mr-big, .mr-row, .mr-pod-step { animation: none !important; } }
@media (max-width: 560px) {
  .mr-cols, .mr-row { grid-template-columns: minmax(0, 1.6fr) minmax(0, .8fr) 76px; }
  .mr-hide-sm { display: none; }
  .mr-panel + .mr-panel { border-left: 0; border-top: 3px solid var(--mr-ink); }
  .mr-detail { padding-left: 14px; }
  .mr-hero-name { max-width: 9ch; }
}
`

/* ───────────────────────── Nézeti adatok (a meccsből számolva) ───────────────────────── */

interface VTeam { id: string; name: string; color: string; score: number }
interface VLine { label: string; value: number }
interface VElo { before: number; after: number; lines: VLine[] }
interface VPlayer {
  id: string
  teamId: string
  name: string
  image: string | null
  userId: string | null
  average: number
  highest: number
  count180: number
  /** Null: nem rangsorolt meccs, vagy még töltődik. */
  wolfram: number | null
  xp: number | null
  /** A passonkénti XP szövege (a cella súgója). */
  xpTitle?: string
  elo: VElo | null
}
type HighlightKind = 'average' | 'highest' | 'checkout' | 'maxes'
interface VHighlight { kind: HighlightKind; value: string; playerId: string }
interface View {
  winnerId: string
  teams: VTeam[]
  unit: 'sets' | 'legs'
  legWinners: string[]
  meta: string
  largestLead: number | null
  players: VPlayer[]
  highlights: VHighlight[]
  ranked: boolean
}

const HL_LABEL: Record<HighlightKind, string> = { average: 'Best average', highest: 'Highest visit', checkout: 'Best checkout', maxes: 'Most 180s' }
const HL_ICON: Record<HighlightKind, LucideIcon> = { average: TrendingUp, highest: Zap, checkout: Crosshair, maxes: Flame }

/** Előjeles szám: +3, −1.5, 0. */
const fmtSigned = (n: number, digits = 0): string => {
  const abs = Math.abs(n).toFixed(digits)
  return Number(abs) === 0 ? '0' : `${n > 0 ? '+' : '−'}${abs}`
}
/** Az ELO-sáv hossza %-ban: a közép a nulla, a félsáv 50%. */
const barPercent = (v: number) => Math.min(50, Math.abs(v) * 4)

/** Az ELO-részletezés egy sorának felirata. */
function partLabel(part: EloPart, ex: EloExplanation, teamId: string, m: MatchView): string {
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

function toView(m: MatchView, r: ResultData, paid: Record<string, number> | undefined, xp: Record<string, PlayerXp[]> | undefined): View {
  const ranked = r.eloRows.length > 0
  const players: VPlayer[] = r.people.map(({ p, team, s }) => {
    const ex = r.explained.get(p.id)
    const passes = xp?.[p.id] ?? []
    return {
      id: p.id,
      teamId: team.id,
      name: p.name,
      image: p.image,
      userId: p.userId,
      average: s && s.darts.darts > 0 ? s.average : 0,
      highest: s?.highest ?? 0,
      count180: s?.buckets.n180 ?? 0,
      wolfram: ranked && paid ? (paid[p.id] ?? 0) : null,
      xp: ranked && xp ? passes.reduce((sum, x) => sum + x.xp, 0) : null,
      xpTitle: passes.length
        ? passes.map((x) => `${isPassId(x.passId) ? PASSES[x.passId].name : 'Pass'} +${x.xp} XP${x.bonus > 0 ? ` (boost +${x.bonus})` : ''}`).join('\n')
        : undefined,
      // A kis tételeket (átlag, kiszállás, leg) elrejtjük, ha nem hoztak semmit.
      elo: ex
        ? {
            before: ex.before,
            after: ex.after,
            lines: ex.parts.filter((x) => x.key === 'match' || Math.abs(x.value) >= 0.05).map((x) => ({ label: partLabel(x, ex, team.id, m), value: x.value })),
          }
        : null,
    }
  })

  const highlights: VHighlight[] = [
    r.best.average && { kind: 'average' as const, value: r.best.average.value.toFixed(1), playerId: r.best.average.person.p.id },
    r.best.highest && { kind: 'highest' as const, value: String(r.best.highest.value), playerId: r.best.highest.person.p.id },
    r.bestCheckout && { kind: 'checkout' as const, value: String(r.bestCheckout.score), playerId: r.bestCheckout.person.p.id },
    r.best.maxes && { kind: 'maxes' as const, value: `×${r.best.maxes.value}`, playerId: r.best.maxes.person.p.id },
  ].filter((h): h is VHighlight => !!h)

  return {
    winnerId: r.winner.id,
    teams: m.teams.map((t) => ({ id: t.id, name: t.name, color: t.color, score: r.mainScore[t.id] ?? 0 })),
    unit: r.unit,
    legWinners: r.legWinners,
    meta: [matchLine(m), r.duration, m.club?.name].filter(Boolean).join(' · '),
    largestLead: r.best.lead?.value ?? null,
    players,
    highlights,
    ranked,
  }
}

/** A legjobb átlagú játékos (a korona viselője). */
function mvpId(players: VPlayer[]): string | null {
  let best: VPlayer | null = null
  for (const p of players) if (p.average > 0 && (!best || p.average > best.average)) best = p
  return best?.id ?? null
}

/** A dobogó a meccsen mért átlag szerint: legfeljebb három játékos, 2–1–3 sorrendben (kettőnél 2–1, egynél nincs). */
function podium(players: VPlayer[]) {
  const HEIGHT = [88, 52, 28]
  const top = players
    .filter((p) => p.average > 0)
    .sort((a, b) => b.average - a.average)
    .slice(0, 3)
    .map((player, i) => ({ player, rank: i + 1, height: HEIGHT[i] ?? 28 }))
  if (top.length < 2) return []
  return top.length === 3 ? [top[1], top[0], top[2]] : [top[1], top[0]]
}

/** A táblázat sorrendje: a győztes csapat elöl, azon belül átlag szerint csökkenő. */
function tableOrder(v: View): VPlayer[] {
  const teamIndex = (id: string) => (id === v.winnerId ? -1 : v.teams.findIndex((t) => t.id === id))
  return [...v.players].sort((a, b) => teamIndex(a.teamId) - teamIndex(b.teamId) || b.average - a.average)
}

/* ───────────────────────── Megjelenítés ───────────────────────── */

/** A játékos kerek profilképe a csapata színével (kép nélkül monogram), opcionális koronával. */
function Avatar({ p, color, crown = false }: { p: VPlayer; color: string; crown?: boolean }) {
  return (
    <span className="mr-av" style={{ '--ra': color, '--rt': onColor(color) } as CSSProperties}>
      {crown && <Crown className="mr-crown" strokeWidth={2.5} aria-label="Best average" />}
      <PlayerAvatar name={p.name} image={p.image} userId={p.userId} guest={!p.userId} size={28} shape="circle" ink border={3} fallbackClassName="bg-[var(--ra)] text-[color:var(--rt)]" />
    </span>
  )
}

const DIAMONDS: CSSProperties[] = [
  { left: '46%', top: 14, background: 'var(--hero-shadow)' },
  { left: '58%', bottom: 16, background: 'var(--orange, #F59E0B)' },
  { left: '36%', bottom: 34, background: 'var(--hero-ink)' },
  { right: 12, top: '48%', background: 'var(--hero-shadow)' },
]

function Hero({ v, onClose }: { v: View; onClose: () => void }) {
  const winner = v.teams.find((t) => t.id === v.winnerId) ?? v.teams[0]
  const ink = onColor(winner.color)
  const vars = { '--hero-bg': winner.color, '--hero-ink': ink, '--hero-shadow': ink === '#fff' ? '#1F2937' : '#fff' } as CSSProperties
  const colorOf = (id: string) => v.teams.find((t) => t.id === id)?.color ?? '#fff'

  return (
    <>
      <header className="mr-hero" style={vars}>
        {DIAMONDS.map((style, i) => <span key={i} className="mr-dia" style={style} aria-hidden />)}
        <button type="button" className="mr-close" onClick={onClose} aria-label="Close"><X className="size-5" strokeWidth={3} /></button>
        <div className="mr-hero-row">
          <div>
            <span className="mr-d mr-sticker"><Trophy className="size-4" strokeWidth={3} aria-hidden /> Winner</span>
            <h2 className="mr-d mr-hero-name">{winner.name}</h2>
            <p className="mr-mono mr-hero-meta">{v.meta}</p>
          </div>
          <div className="mr-scores" role="img" aria-label={v.teams.map((t) => `${t.name} ${t.score} ${v.unit}`).join(', ')}>
            <span className="mr-d mr-big mr-big--solid">{winner.score}</span>
            {v.teams.filter((t) => t.id !== winner.id).map((t) => <span key={t.id} className="mr-d mr-big mr-big--ghost">{t.score}</span>)}
          </div>
        </div>
      </header>
      <div className="mr-strip">
        <span className="mr-mono mr-muted">{v.unit}</span>
        {v.legWinners.length > 0 && (
          <span className="mr-pips" role="list">
            {v.legWinners.map((id, i) => <i key={i} role="listitem" className="mr-pip" title={`Leg ${i + 1}`} style={{ background: colorOf(id), borderColor: colorOf(id) }} />)}
          </span>
        )}
        {v.largestLead ? <span className="mr-mono mr-muted mr-strip-end">Largest lead +{v.largestLead}</span> : null}
      </div>
    </>
  )
}

function Highlights({ v }: { v: View }) {
  const rows = v.highlights.flatMap((h) => {
    const p = v.players.find((x) => x.id === h.playerId)
    const color = v.teams.find((t) => t.id === p?.teamId)?.color
    return p && color ? [{ h, p, color }] : []
  })
  if (rows.length === 0) return null
  return (
    <section className="mr-panel" aria-label="Highlights">
      <h3 className="mr-mono mr-panel-title">Highlights</h3>
      {rows.map(({ h, p, color }) => {
        const Icon = HL_ICON[h.kind]
        return (
          <div key={h.kind} className="mr-hl">
            <span className="mr-ic" style={{ background: color, color: onColor(color) }}><Icon className="size-[18px]" strokeWidth={2.5} aria-hidden /></span>
            <div className="mr-hl-main">
              <div className="mr-mono mr-muted">{HL_LABEL[h.kind]}</div>
              <div className="mr-d mr-hl-value">{h.value}</div>
            </div>
            <span className="mr-hl-who"><span>{p.name}</span><Avatar p={p} color={color} /></span>
          </div>
        )
      })}
    </section>
  )
}

function Podium({ v }: { v: View }) {
  const slots = podium(v.players)
  if (slots.length === 0) return null
  const top = mvpId(v.players)
  return (
    <section className="mr-panel" aria-label="Podium">
      <h3 className="mr-mono mr-panel-title">Average on the night</h3>
      <div className="mr-pod">
        {slots.map(({ player: p, rank, height }, i) => {
          const color = v.teams.find((t) => t.id === p.teamId)?.color ?? '#888'
          return (
            <div key={p.id} className="mr-pod-col">
              <div className="mr-pod-who">
                <Avatar p={p} color={color} crown={p.id === top} />
                <span>{p.name}</span>
                <span className="mr-d text-base">{p.average.toFixed(1)}</span>
              </div>
              <div className="mr-pod-step" style={{ height, background: color, color: onColor(color), animationDelay: `${0.2 + i * 0.12}s` }}>
                <span className="mr-d text-3xl">{rank}</span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/** Az ELO-változás lebontása: tételenként egy sáv (zöld a nyereség, piros a veszteség) és az összeg. */
function EloDetail({ p }: { p: VPlayer }) {
  const elo = p.elo
  if (!elo) return null
  return (
    <div className="mr-detail" role="region" aria-label={`${p.name} ELO breakdown`}>
      {elo.lines.map((line) => (
        <div key={line.label} className="mr-line">
          <span>{line.label}</span>
          <span className="mr-bar" aria-hidden><i data-s={line.value >= 0 ? 'up' : 'down'} style={{ width: `${barPercent(line.value)}%` }} /><b /></span>
          <span className="mr-num mr-mono">{fmtSigned(line.value, 1)}</span>
        </div>
      ))}
      <div className="mr-line mr-total">
        <span>Total</span>
        <span className="mr-mono mr-num">{elo.before} → {elo.after}</span>
        <span className="mr-num mr-mono">{fmtSigned(elo.after - elo.before)}</span>
      </div>
    </div>
  )
}

/** Egy összevont táblázat: átlag, rekordok, jutalom és ELO-változás; az ELO-ra kattintva lenyílik a lebontás. */
function Players({ v }: { v: View }) {
  const order = tableOrder(v)
  const [open, setOpen] = useState<string | null>(() => order.find((p) => p.elo)?.id ?? null)
  const top = mvpId(v.players)
  return (
    <section aria-label="Players">
      <div className="mr-cols mr-mono">
        <span>Player</span><span className="mr-num">Avg</span><span className="mr-num mr-hide-sm">Hi</span><span className="mr-num mr-hide-sm">180</span>
        <span className="mr-num mr-hide-sm">Wolfram</span><span className="mr-num mr-hide-sm">XP</span><span className="mr-num">Elo</span>
      </div>
      {order.map((p, i) => {
        const color = v.teams.find((t) => t.id === p.teamId)?.color ?? '#888'
        const delta = p.elo ? p.elo.after - p.elo.before : 0
        const expanded = open === p.id
        const cells = (
          <>
            <span className="mr-name"><Avatar p={p} color={color} crown={p.id === top} /><span>{p.name}</span></span>
            <span className="mr-num">
              {p.average > 0 ? p.average.toFixed(1) : '–'}
              {p.average > 0 && <i className="mr-avgbar" style={{ width: `${Math.min(100, Math.round(p.average))}%`, background: color }} />}
            </span>
            <span className="mr-num mr-hide-sm">{p.highest || '–'}</span>
            <span className="mr-num mr-hide-sm">{p.count180}</span>
            <span className="mr-num mr-hide-sm">{p.wolfram ?? '–'}</span>
            <span className="mr-num mr-hide-sm" title={p.xpTitle}>{p.xp ?? '–'}</span>
            {p.elo ? (
              <span className="mr-chip" data-s={delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'}>{fmtSigned(delta)}<ChevronDown aria-hidden strokeWidth={3} /></span>
            ) : (
              <span className="mr-num">–</span>
            )}
          </>
        )
        const style = { animationDelay: `${i * 70 + 300}ms` }
        return (
          <Fragment key={p.id}>
            {p.elo ? (
              <button type="button" className="mr-row" style={style} aria-expanded={expanded} onClick={() => setOpen(expanded ? null : p.id)}>{cells}</button>
            ) : (
              <div className="mr-row" style={style}>{cells}</div>
            )}
            {expanded && <EloDetail p={p} />}
          </Fragment>
        )
      })}
      {!v.ranked && <p className="mr-note">Not ranked: ELO, Wolfram and XP need two teams with registered players (guests don't get an ELO).</p>}
    </section>
  )
}

interface Props {
  match: MatchView
  rows: TurnRow[]
  stats: MatchStatsView
  onClose: () => void
}

/** A meccs összegzése, amikor véget ér (és a "Result" gombra): győztes, leg-sáv, kiemelések, dobogó, játékos-táblázat ELO-részletezéssel. */
export function MatchResult({ match: m, rows, stats, onClose }: Props) {
  const rewards = useMatchRewards(m.id, m.status === 'ENDED')
  const xp = useMatchXp(m.id, m.status === 'ENDED')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const r = buildResult(m, rows, stats)
  if (!r) return null
  const v = toView(m, r, rewards.data, xp.data)

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 p-4 sm:p-8" onClick={onClose} role="dialog" aria-modal="true" aria-label="Match result">
      <style>{STYLE}</style>
      <article className="mr" onClick={(e) => e.stopPropagation()}>
        <Hero v={v} onClose={onClose} />
        <div className="mr-band">
          <Highlights v={v} />
          <Podium v={v} />
        </div>
        <Players v={v} />
        <footer className="mr-foot">
          <button type="button" className="mr-btn mr-btn--accent" onClick={onClose}>View match</button>
          <Link to="/match" className="mr-btn">All matches</Link>
          {m.club && (
            <Link to="/clubs/$clubId" params={{ clubId: m.club.id }} className="mr-foot-aside mr-mono mr-link">{m.club.name} · Leaderboard</Link>
          )}
        </footer>
      </article>
    </div>
  )
}
