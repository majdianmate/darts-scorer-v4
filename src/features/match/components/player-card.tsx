import { cn } from '#/lib/utils'
import type { StatsView } from '../lib/stats/stat-set'
import type { PlayerView } from '../lib/match-view'
import { PlayerAvatar } from './player-avatar'

interface Props {
  player: PlayerView
  stats?: StatsView
  /** A dobó csapat aktuális játékosa ("UP"). */
  up: boolean
  /** A nem dobó csapat soron következő játékosa ("NEXT"). */
  next: boolean
  interactive: boolean
  onSelect: () => void
}

function Stat({ label, value, up }: { label: string; value: string; up: boolean }) {
  return (
    <span className="block">
      <span className={cn('block font-mono text-[10px] font-black uppercase tracking-wider', up ? 'text-white/60' : 'text-muted-foreground')}>{label}</span>
      <span className="block text-xl font-black leading-tight tabular-nums">{value}</span>
    </span>
  )
}

export function PlayerCard({ player, stats, up, next, interactive, onSelect }: Props) {
  const match = stats && stats.darts.darts ? stats.average.toFixed(1) : '–'
  const leg = stats && stats.legAverage.leg > 0 ? stats.legAverage.leg.toFixed(1) : '–'

  const body = (
    <>
      {(up || next) && (
        <span className="absolute -top-3 right-3 border-2 border-black bg-warning px-1.5 py-0.5 font-mono text-[10px] font-black text-black">{up ? 'UP' : 'NEXT'}</span>
      )}
      <span className="flex items-center gap-3">
        <PlayerAvatar name={player.name} image={player.image} userId={player.userId} guest={!player.userId} size={40} />
        <span className="min-w-0 flex-1 truncate text-lg font-black">{player.name}</span>
      </span>
      <span className="mt-3 grid grid-cols-3 gap-3">
        <Stat label="Match" value={match} up={up} />
        <Stat label="Leg" value={leg} up={up} />
        <Stat label="ELO" value={(player.eloAfter ?? player.user?.elo) != null ? String(player.eloAfter ?? player.user?.elo) : '–'} up={up} />
      </span>
      {player.eloBefore != null && player.eloAfter != null && (
        <span className={cn('mt-2 inline-block font-mono text-xs font-black', player.eloAfter >= player.eloBefore ? 'text-emerald-500' : 'text-red-500')}>
          {player.eloAfter >= player.eloBefore ? '+' : ''}{player.eloAfter - player.eloBefore} ELO
        </span>
      )}
    </>
  )

  const cls = cn('relative block w-full rounded-md border-[3px] border-black p-3 text-left', up ? 'bg-black text-white' : 'bg-card text-foreground')

  return interactive ? (
    <button type="button" title="Set as the next thrower" onClick={(e) => { e.stopPropagation(); onSelect() }} className={cn(cls, 'transition-transform hover:-translate-y-0.5')}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  )
}