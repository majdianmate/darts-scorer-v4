import { useMemo, useState } from 'react'
import { cn } from '#/lib/utils'
import type { TurnRow } from '../lib/history'
import type { MatchView } from '../lib/match-view'
import { PlayerAvatar } from './player-avatar'

type Mode = 'NONE' | 'TEAM' | 'ALL'
const MODES: { key: Mode; label: string }[] = [
  { key: 'NONE', label: 'Compare to none' },
  { key: 'TEAM', label: 'Compare to team' },
  { key: 'ALL', label: 'Compare to everyone' },
]
const MAX = 180
const GRID = [60, 100, 140, 180]

/** Csapaton belül eltérő árnyalat: felváltva világosabb / sötétebb. */
const shade = (color: string, i: number) =>
  i === 0 ? color : `color-mix(in srgb, ${color}, ${i % 2 ? 'white' : 'black'} ${Math.min(30 * Math.ceil(i / 2), 70)}%)`

interface Visit { score: number; leg: number; forced: boolean }
interface Series {
  id: string
  name: string
  image: string | null
  guest: boolean
  userId: string | null
  teamId: string
  teamName: string
  color: string
  visits: Visit[]
}

/** Egész meccs: a játékosok dobásai oszlopokban. A kör = a játékos saját k-adik dobása, így minden játékos ugyanabban a körben hasonlítható. */
export function VisitsChart({ match, rows }: { match: MatchView; rows: TurnRow[] }) {
  const [mode, setMode] = useState<Mode>('NONE')
  const [sel, setSel] = useState<string | null>(null)
  const [tip, setTip] = useState<{ x: number; y: number; k: number } | null>(null)

  const series = useMemo<Series[]>(() => {
    const legNo = new Map(rows.map((r) => [r.id, r.legNumber]))
    return match.teams.flatMap((t) =>
      t.players.map((p, i) => ({
        id: p.id,
        name: p.name,
        image: p.image,
        guest: !p.userId,
        userId: p.userId ?? null,
        teamId: t.id,
        teamName: t.name,
        color: shade(t.color, i),
        visits: match.turns
          .filter((x) => x.playerId === p.id)
          .map((x) => ({ score: x.score, leg: legNo.get(x.id) ?? 1, forced: x.forced })),
      })),
    )
  }, [match.teams, match.turns, rows])

  const anchor = series.find((s) => s.id === sel) ?? series[0]
  const shown = !anchor ? [] : mode === 'NONE' ? [anchor] : mode === 'TEAM' ? series.filter((s) => s.teamId === anchor.teamId) : series
  const groups = Math.max(1, ...shown.map((s) => s.visits.length))
  const total = match.turns.length
  const bold = groups * shown.length <= 40
  const step = Math.max(1, Math.ceil(groups / 20))

  return (
    <section className="mt-box flex min-h-0 flex-1 flex-col overflow-hidden bg-card">
      <header className="flex flex-wrap items-center gap-4 border-b-[3px] border-black bg-black px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 className="cl-display text-4xl text-white sm:text-5xl" style={{ lineHeight: 1.05 }}>Visits</h2>
          <p className="mt-1 font-mono text-[11px] font-black uppercase tracking-wider text-white/60">
            Whole match · {total} visit{total === 1 ? '' : 's'}
          </p>
        </div>
        <div role="radiogroup" aria-label="Compare" className="flex flex-wrap gap-2">
          {MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              role="radio"
              aria-checked={mode === m.key}
              onClick={() => setMode(m.key)}
              className={cn(
                'rounded-md border-2 border-white px-3 py-1.5 text-xs font-black uppercase',
                mode === m.key ? 'bg-warning text-black' : 'bg-black text-white hover:bg-white/10',
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      <div className="flex flex-wrap gap-2 border-b-[3px] border-black p-3">
        {series.map((s) => {
          const active = mode === 'ALL' ? true : s.id === anchor?.id
          return (
            <button
              key={s.id}
              type="button"
              disabled={mode === 'ALL'}
              onClick={() => setSel(s.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-md border-2 border-[var(--mt-ink)] py-1 pl-1 pr-2.5 text-sm font-black disabled:cursor-default',
                active ? 'bg-[var(--mt-ink)] text-white' : 'bg-card text-foreground hover:bg-muted',
              )}
            >
              <span className="relative shrink-0">
                <PlayerAvatar name={s.name} image={s.image} userId={s.userId} guest={s.guest} size={28} />
                <span className="absolute -bottom-1 -right-1 size-3.5 rounded-sm border-2 border-white" style={{ background: s.color }} />
              </span>
              {s.name}
              <span className={cn('font-mono text-[10px] uppercase', active ? 'text-white/60' : 'text-muted-foreground')}>{s.teamName}</span>
            </button>
          )
        })}
      </div>

      {total === 0 ? (
        <div className="grid flex-1 place-items-center p-8 text-center font-black uppercase text-muted-foreground">No visits yet</div>
      ) : (
        <div className="flex min-h-0 flex-1 p-4 pb-2">
          <div className="relative mb-6 w-9 shrink-0">
            {GRID.map((v) => (
              <span
                key={v}
                className="absolute right-2 -translate-y-1/2 font-mono text-[10px] font-black text-muted-foreground"
                style={{ bottom: `${(v / MAX) * 100}%` }}
              >
                {v}
              </span>
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="relative min-h-0 flex-1 border-b-[3px] border-l-[3px] border-[var(--mt-ink)]">
              {GRID.map((v) => (
                <span
                  key={v}
                  className="pointer-events-none absolute inset-x-0 border-t border-dashed border-foreground/25"
                  style={{ bottom: `${(v / MAX) * 100}%` }}
                />
              ))}
              <div className="absolute inset-0 flex items-end">
                {Array.from({ length: groups }, (_, k) => (
                  <div
                    key={k}
                    className="flex h-full min-w-0 flex-1 items-end gap-px px-px hover:bg-foreground/10"
                    onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, k })}
                    onMouseLeave={() => setTip(null)}
                  >
                    {shown.map((s) => {
                      const v = s.visits[k]
                      if (!v) return <div key={s.id} className="min-w-0 flex-1" />
                      return (
                        <div
                          key={s.id}
                          className={cn(
                            'min-w-0 flex-1',
                            bold ? 'border-2 border-[var(--mt-ink)]' : 'border-x border-black/40',
                            v.score === 0 && 'opacity-50',
                          )}
                          style={{ height: `${Math.max((v.score / MAX) * 100, 1.5)}%`, background: s.color }}
                        />
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex h-6 pt-1">
              {Array.from({ length: groups }, (_, k) => (
                <div key={k} className="flex min-w-0 flex-1 justify-center">
                  <span className="whitespace-nowrap font-mono text-[10px] font-black text-muted-foreground">
                    {k === 0 || (k + 1) % step === 0 ? k + 1 : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tip && (
        <div
          className="pointer-events-none fixed z-50 min-w-44 rounded-md border-2 border-white/80 bg-black px-3 py-2 text-white shadow-lg"
          style={{ left: tip.x > window.innerWidth - 280 ? tip.x - 240 : tip.x + 14, top: tip.y + 14 }}
        >
          <p className="mb-1.5 font-mono text-[10px] font-black uppercase tracking-wider text-white/60">Visit #{tip.k + 1}</p>
          <div className="space-y-1.5">
            {shown.map((s) => {
              const v = s.visits[tip.k]
              if (!v) return null
              return (
                <p key={s.id} className="flex items-center gap-2 text-sm font-bold">
                  <span className="relative shrink-0">
                    <PlayerAvatar name={s.name} image={s.image} userId={s.userId} guest={s.guest} size={24} />
                    <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-sm border border-white" style={{ background: s.color }} />
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {s.name}
                    <span className="ml-1 font-mono text-[10px] text-white/50">{s.teamName}</span>
                  </span>
                  <span className="font-black tabular-nums">{v.score}</span>
                  <span className="font-mono text-[10px] text-white/50">L{v.leg}{v.forced ? ' F' : ''}</span>
                </p>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}