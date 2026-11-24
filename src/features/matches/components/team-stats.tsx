import type { MatchStatsView } from '../lib/stats/engine'
import type { StatsView } from '../lib/stats/stat-set'
import type { MatchTeamItem } from '../types/match.types'

const pct = (p: number | null) => (p === null ? '–' : `${p.toFixed(0)}%`)

const ROWS: { label: string; get: (s: StatsView) => string }[] = [
  { label: '3-dart avg', get: (s) => (s.darts.darts ? s.average.toFixed(1) : '–') },
  { label: 'First 9 avg', get: (s) => (s.darts.darts ? s.firstNine.toFixed(1) : '–') },
  { label: 'Highest visit', get: (s) => String(s.highest) },
  { label: '60+', get: (s) => String(s.buckets.n60) },
  { label: '100+', get: (s) => String(s.buckets.n100) },
  { label: '140+', get: (s) => String(s.buckets.n140) },
  { label: '180', get: (s) => String(s.buckets.n180) },
  { label: 'Checkout %', get: (s) => (s.checkout.chances ? `${pct(s.checkout.percent)} (${s.checkout.hits}/${s.checkout.chances})` : '–') },
  { label: 'Best checkout', get: (s) => (s.checkout.best ? String(s.checkout.best) : '–') },
  { label: 'Double %', get: (s) => (s.doubles.attempts ? `${pct(s.doubles.percent)} (${s.doubles.hits}/${s.doubles.attempts})` : '–') },
  { label: 'Legs won', get: (s) => `${s.legs.won}/${s.legs.played}` },
  { label: 'Best leg', get: (s) => (s.legs.best === null ? '–' : `${s.legs.best} darts`) },
  { label: 'Darts thrown', get: (s) => String(s.darts.darts) },
]

/** A csapat és a játékosai statisztikái egymás mellett. */
export function TeamStats({ team, stats }: { team: MatchTeamItem; stats: MatchStatsView }) {
  const columns = [
    { key: 'team', title: 'Team', view: stats.teams[team.id] },
    ...team.players.map((p) => ({ key: p.id, title: p.name, view: stats.players[p.id] })),
  ]
  const grid = { gridTemplateColumns: `minmax(0,1.3fr) repeat(${columns.length}, minmax(0,1fr))` }

  return (
    <div className="border-t-[3px] border-black bg-card p-4 text-foreground">
      <div className="grid items-end gap-2 border-b-2 border-black pb-2 font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground" style={grid}>
        <span />
        {columns.map((c) => <span key={c.key} className="truncate text-right">{c.title}</span>)}
      </div>
      {ROWS.map((row) => (
        <div key={row.label} className="grid items-center gap-2 border-b-2 border-dashed border-foreground/15 py-2.5 last:border-0" style={grid}>
          <span className="truncate text-sm font-black uppercase">{row.label}</span>
          {columns.map((c) => (
            <span key={c.key} className="truncate text-right font-mono text-sm font-black tabular-nums">{c.view ? row.get(c.view) : '–'}</span>
          ))}
        </div>
      ))}
    </div>
  )
}