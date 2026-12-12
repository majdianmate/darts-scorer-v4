import { Link } from '@tanstack/react-router'
import { ArrowRight, Swords } from 'lucide-react'
import { cn } from '#/lib/utils'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { onColor } from '#/features/clubs/lib/colors'
import '#/features/clubs/clubs.css'
import '#/features/match/match.css'
import { Sparkline } from '#/features/match/components/sparkline'
import { useActiveMatches } from '#/features/match/hooks/use-match-lists'
import { useDashboard } from '../hooks/use-dashboard'
import { WalletChip } from '#/features/wallet/components/wallet-chip'

const delta = (d: number) => `${d > 0 ? '+' : ''}${d}`
const deltaCls = (d: number) => (d > 0 ? 'bg-emerald-400 text-black' : d < 0 ? 'bg-red-400 text-black' : 'bg-muted text-foreground')
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '')

/** A főoldal: a saját ELO, forma, az élő meccsek és az utolsó befejezett meccsek. */
export function DashboardPage() {
  const { data, isPending, error } = useDashboard()
  const { data: active = [] } = useActiveMatches()

  if (isPending) return <PageSpinner />
  if (error || !data) return <p className="p-8 font-bold text-muted-foreground">{error?.message ?? 'Could not load the dashboard.'}</p>

  const winRate = data.played > 0 ? Math.round((data.wins / data.played) * 100) : null
  // A vonal az ELO-tartományhoz skálázva (a sparkline 0-tól skáláz, 1000 körül lapos lenne)
  const floor = data.trend.length > 0 ? Math.min(...data.trend) - 20 : 0
  const trend = data.trend.map((v) => v - floor)

  return (
    <div className="clubs w-full min-w-0 max-w-6xl space-y-8 px-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-black uppercase tracking-widest text-muted-foreground">Dashboard</p>
          <h1 className="cl-display text-5xl md:text-6xl" style={{ lineHeight: 1 }}>Hey, {data.name}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <WalletChip />
          <Link to="/match" className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-5 py-3 text-lg font-black uppercase text-[#1F2937] no-underline">
            <Swords className="size-5" strokeWidth={3} /> Matches
          </Link>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ELO */}
        <section className="mt-box bg-card p-5">
          <p className="font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">Your ELO</p>
          <div className="mt-1 flex items-end gap-3">
            <span className="cl-display text-7xl tabular-nums" style={{ lineHeight: 1 }}>{data.rated > 0 ? data.elo : '–'}</span>
            {data.lastDelta !== null && (
              <span className={cn('mb-2 rounded-sm border-2 border-black px-2 py-0.5 font-mono text-sm font-black', deltaCls(data.lastDelta))}>{delta(data.lastDelta)}</span>
            )}
          </div>
          {data.rated === 0 ? (
            <p className="mt-3 text-sm font-bold text-muted-foreground">Unranked — finish a match with a registered opponent to get your first rating.</p>
          ) : (
            <>
              <div className="mt-4"><Sparkline values={trend} width={240} height={56} color="#2DD4BF" /></div>
              <p className="mt-2 font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{data.rated} rated match{data.rated === 1 ? '' : 'es'}</p>
            </>
          )}
          {data.form.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {[...data.form].reverse().map((f, i) => (
                <span key={i} className={cn('grid size-7 place-items-center rounded-sm border-2 border-black text-xs font-black', f === 'W' ? 'bg-emerald-400 text-black' : 'bg-red-400 text-black')}>{f}</span>
              ))}
              {winRate !== null && <span className="ml-2 font-mono text-xs font-black uppercase text-muted-foreground">{winRate}% wins · last {data.played}</span>}
            </div>
          )}
        </section>

        {/* Élő meccsek */}
        <section className="lg:col-span-2">
          <h2 className="cl-display mb-4 text-3xl">Live matches {active.length > 0 && <span className="font-mono text-base font-bold text-muted-foreground">({active.length})</span>}</h2>
          {active.length === 0 ? (
            <div className="mt-hatch grid h-40 place-items-center rounded-md border-[3px] border-dashed border-foreground/30 text-center">
              <p className="text-sm font-black uppercase">No live matches<br /><span className="font-mono text-xs font-bold text-muted-foreground">Start one from Matches</span></p>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {active.map((m) => (
                <li key={m.id}>
                  <Link to="/match/$matchId" params={{ matchId: m.id }} className="mt-box mt-press block bg-card p-4 text-foreground no-underline">
                    <p className="flex items-center gap-2 font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                      <span className="size-2 animate-pulse rounded-full bg-primary" /> Live{m.club ? ` · ${m.club.name}` : ''}
                    </p>
                    <div className="mt-3 space-y-2">
                      {m.teams.map((t) => (
                        <p key={t.id} className="flex items-center gap-2 text-lg font-black">
                          <span className="size-4 shrink-0 rounded-sm border-2 border-black" style={{ background: t.color }} />
                          <span className="truncate">{t.name}</span>
                          <span className="ml-auto truncate font-mono text-[11px] font-bold text-muted-foreground">{t.players.map((p) => p.name).join(', ')}</span>
                        </p>
                      ))}
                    </div>
                    <p className="mt-3 flex items-center gap-1 text-sm font-black uppercase">Continue <ArrowRight className="size-4" strokeWidth={3} /></p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Utolsó meccsek */}
      <section>
        <h2 className="cl-display mb-4 text-3xl">Recent matches</h2>
        {data.recent.length === 0 ? (
          <p className="font-bold text-muted-foreground">No finished matches yet.</p>
        ) : (
          <ul className="space-y-3">
            {data.recent.map((m) => (
              <li key={m.id}>
                <Link to="/match/$matchId" params={{ matchId: m.id }} className="mt-box-sm mt-press flex flex-wrap items-center gap-3 bg-card px-4 py-3 text-foreground no-underline">
                  <span className={cn('grid size-9 shrink-0 place-items-center rounded-sm border-2 border-black text-sm font-black', m.won ? 'bg-emerald-400 text-black' : 'bg-red-400 text-black')}>{m.won ? 'W' : 'L'}</span>
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 font-black">
                    {m.teams.map((t, i) => (
                      <span key={t.id} className="flex items-center gap-2">
                        {i > 0 && <span className="text-muted-foreground">vs</span>}
                        <span className="size-3 rounded-sm border-2 border-black" style={{ background: t.color }} />
                        <span className={cn('truncate', t.id === m.myTeamId && 'underline decoration-2')}>{t.name}</span>
                        <span className="font-mono tabular-nums text-muted-foreground">{t.legs}</span>
                      </span>
                    ))}
                  </span>
                  {m.club && <span className="border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase" style={{ background: m.club.color, color: onColor(m.club.color) }}>{m.club.name}</span>}
                  <span className="font-mono text-xs font-bold uppercase text-muted-foreground">{day(m.endedAt)}</span>
                  {m.delta !== null && <span className={cn('rounded-sm border-2 border-black px-1.5 py-0.5 font-mono text-xs font-black', deltaCls(m.delta))}>{delta(m.delta)}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}