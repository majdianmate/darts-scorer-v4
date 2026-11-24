import { Crown } from 'lucide-react'
import { cn } from '#/lib/utils'
import { onColor } from '#/features/clubs/lib/colors'
import type { TurnRow } from '../lib/history'
import type { MatchStatsView } from '../lib/stats/engine'
import { STAT_TILES } from '../lib/stats-tiles'
import type { MatchTeamItem } from '../types/match.types'
import { RecentVisits } from './recent-visits'

interface Props {
  team: MatchTeamItem
  stats: MatchStatsView
  isLeader: (tileKey: string) => boolean
  /** A csapat körei időrendben. */
  rows: TurnRow[]
  currentLegId: string | null
}

const cols = { gridTemplateColumns: 'minmax(0,1.7fr) repeat(6, minmax(0,1fr))' }
const pct = (p: number | null) => (p === null ? '—' : `${p.toFixed(0)}%`)

export function TeamStatsFace({ team, stats, isLeader, rows, currentLegId }: Props) {
  const view = stats.teams[team.id]
  if (!view) return null

  return (
    <div className="space-y-4 p-4" style={{ background: `color-mix(in srgb, ${team.color} 22%, var(--mt-ink))` }}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STAT_TILES.map((tile) => {
          const lead = tile.crown && isLeader(tile.key)
          return (
            <div
              key={tile.key}
              className={cn('relative rounded-md border-[3px] border-black px-3 py-2.5 shadow-[3px_3px_0_#000]', !lead && 'bg-card text-foreground')}
              style={lead ? { background: team.color, color: onColor(team.color) } : undefined}
            >
              {lead && <Crown className="absolute right-2 top-2 size-4" strokeWidth={3} aria-label="Leader" />}
              <p className="font-mono text-[10px] font-black uppercase tracking-wider opacity-80">{tile.label}</p>
              <p className="mt-1 text-2xl font-black leading-none tabular-nums sm:text-3xl">{tile.text(view)}</p>
            </div>
          )
        })}
      </div>

      <div className="overflow-hidden rounded-md border-[3px] border-black bg-card text-foreground">
        <div className="grid items-center gap-2 bg-black px-3 py-2 font-mono text-[10px] font-black uppercase tracking-wider text-white" style={cols}>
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
            <div key={p.id} className="grid items-center gap-2 border-t-2 border-black/30 px-3 py-2.5 text-sm font-black" style={cols}>
              <span className="truncate">{p.name}</span>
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

      <RecentVisits rows={rows} color={team.color} currentLegId={currentLegId} />
    </div>
  )
}