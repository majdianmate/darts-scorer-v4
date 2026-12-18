import { Link } from '@tanstack/react-router'
import { CountUp } from '#/components/fx/count-up'
import { Sparkline } from '#/features/match/components/sparkline'
import { useDashboard } from '#/features/dashboard/hooks/use-dashboard'
import { cn } from '#/lib/utils'

/** Kicsi ELO-kártya: a jelenlegi ELO, az utolsó meccsek formája (W / L) és a trend; a részletekhez a Dashboard. */
export function EloMini() {
  const { data } = useDashboard()
  if (!data) return null
  const floor = data.trend.length > 0 ? Math.min(...data.trend) - 20 : 0
  const trend = data.trend.map((v) => v - floor)
  return (
    <section className="mt-box bg-card p-4 text-foreground">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">Your ELO</p>
        <Link to="/dashboard" className="font-mono text-[11px] font-black uppercase underline">Dashboard</Link>
      </div>
      <div className="mt-1 flex items-end gap-3">
        <span className="cl-display text-5xl tabular-nums" style={{ lineHeight: 1 }}>{data.rated > 0 ? <CountUp value={data.elo} duration={1} /> : '–'}</span>
        {data.lastDelta !== null && (
          <span className={cn('mb-1 rounded-sm border-2 border-black px-2 py-0.5 font-mono text-sm font-black', data.lastDelta > 0 ? 'bg-emerald-400 text-black' : data.lastDelta < 0 ? 'bg-red-400 text-black' : 'bg-muted')}>
            {data.lastDelta > 0 ? '+' : ''}{data.lastDelta}
          </span>
        )}
      </div>
      {data.rated === 0 ? (
        <p className="mt-2 text-xs font-bold text-muted-foreground">Unranked: finish a rated match to get your first rating.</p>
      ) : (
        <>
          <div className="mt-3"><Sparkline values={trend} width={240} height={40} color="var(--turquoise)" /></div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {[...data.form].reverse().slice(-8).map((f, i) => (
              <span key={i} className={cn('grid size-6 place-items-center rounded-sm border-2 border-black text-[11px] font-black', f === 'W' ? 'bg-emerald-400 text-black' : 'bg-red-400 text-black')}>{f}</span>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
