import { Crown } from 'lucide-react'
import type { TurnRow } from '../lib/history'
import type { MatchStatsView } from '../lib/stats/engine'
import { STAT_TILES } from '../lib/stats-tiles'
import type { TeamView } from '../lib/match-view'
import { RecentVisits } from './recent-visits'

interface Props {
  team: TeamView
  stats: MatchStatsView
  isLeader: (tileKey: string) => boolean
  /** A csapat körei időrendben. */
  rows: TurnRow[]
  currentLegId: string | null
}

const cols = { gridTemplateColumns: 'minmax(0,1.7fr) repeat(6, minmax(0,1fr))' }
const pct = (p: number | null) => (p === null ? '—' : `${p.toFixed(0)}%`)

/**
 * A csapat statisztika-oldala a panel sötét felületén: csempék (a vezető csempe csapatszínű kerettel és koronával),
 * játékos-táblázat, utolsó körök. A színek a panel `--tp-accent` változójából jönnek.
 */
export function TeamStatsFace({ team, stats, isLeader, rows, currentLegId }: Props) {
  const view = stats.teams[team.id]
  if (!view) return null

  return (
    <div className="space-y-4 p-4">
      <div className="grid grid-cols-2 gap-3 @md:grid-cols-3 @2xl:grid-cols-4">
        {STAT_TILES.map((tile) => {
          const lead = tile.crown && isLeader(tile.key)
          return (
            <div
              key={tile.key}
              className="relative min-w-0 border-2 border-white/15 px-3.5 py-3"
              style={lead ? { borderColor: 'var(--tp-accent)', boxShadow: '4px 4px 0 color-mix(in srgb, var(--tp-accent) 35%, transparent)' } : undefined}
            >
              {lead && <Crown className="absolute right-2.5 top-2.5 size-4 text-warning" strokeWidth={3} aria-label="Leader" />}
              <p className="truncate pr-6 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-white/55">{tile.label}</p>
              <p className="tp-display mt-1.5 truncate text-[clamp(1.4rem,3.2cqw,2.1rem)] leading-none tabular-nums" style={lead ? { color: 'var(--tp-accent)' } : undefined}>
                {tile.text(view)}
              </p>
            </div>
          )
        })}
      </div>

      <div className="overflow-hidden border-2 border-white/15">
        <div className="grid items-center gap-2 bg-white/[0.07] px-3.5 py-2.5 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-white/55" style={cols}>
          <span>Player</span>
          <span className="text-right">Match</span>
          <span className="text-right">Leg</span>
          <span className="text-right">1st 9</span>
          <span className="text-right">CO%</span>
          <span className="text-right">180</span>
          <span className="text-right">High</span>
        </div>
        {team.players.map((p) => {
          const s = stats.players[p.id]
          return (
            <div key={p.id} className="grid items-center gap-2 border-t-2 border-white/10 px-3.5 py-3 text-sm font-black" style={cols}>
              <span className="truncate text-base">{p.name}</span>
              <span className="text-right font-mono tabular-nums">{s && s.darts.darts ? s.average.toFixed(1) : '–'}</span>
              <span className="text-right font-mono tabular-nums">{s && s.legAverage.leg > 0 ? s.legAverage.leg.toFixed(1) : '–'}</span>
              <span className="text-right font-mono tabular-nums">{s && s.firstNine > 0 ? s.firstNine.toFixed(1) : '–'}</span>
              <span className="text-right font-mono tabular-nums">{s && s.checkout.chances ? pct(s.checkout.percent) : '—'}</span>
              <span className="text-right font-mono tabular-nums">{s ? s.buckets.n180 : 0}</span>
              <span className="text-right font-mono tabular-nums">{s ? s.highest : 0}</span>
            </div>
          )
        })}
      </div>

      <RecentVisits rows={rows} currentLegId={currentLegId} />
    </div>
  )
}
