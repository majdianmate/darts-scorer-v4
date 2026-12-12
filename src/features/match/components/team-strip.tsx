import { Crown } from 'lucide-react'
import type { StatsView } from '../lib/stats/stat-set'
import { STAT_TILES } from '../lib/stats-tiles'

/** A pontszám-oldal alján látszó csapat-statisztikák. */
const STRIP = ['leg', 'prevLeg', 'game', 'first9', 'checkoutRate', '180']

/**
 * A csapat alap statisztikái egy sávban (leg-átlag, előző leg, meccs-átlag, első 9, kiszálló %, 180-ak).
 * A vezető csapat értéke mellett korona látszik. A szín a panelé (`currentColor`), a vonalak a megadott `line`.
 */
export function TeamStrip({ stats, isLeader, line }: { stats: StatsView | undefined; isLeader: (tileKey: string) => boolean; line: string }) {
  if (!stats) return null
  return (
    <div className="grid shrink-0 grid-cols-3 border-t-2 @3xl:grid-cols-6" style={{ borderColor: line }}>
      {STRIP.map((key) => {
        const tile = STAT_TILES.find((t) => t.key === key)
        if (!tile) return null
        return (
          <div key={key} className="min-w-0 border-b-2 border-r-2 px-4 py-2.5 nth-[3n]:border-r-0 nth-[n+4]:border-b-0 @3xl:nth-[3n]:border-r-2 @3xl:last:border-r-0 @3xl:border-b-0" style={{ borderColor: line }}>
            <p className="truncate font-mono text-[10px] font-black uppercase tracking-[0.16em] opacity-60">{tile.label}</p>
            <p className="tp-display flex items-center gap-1.5 truncate text-lg leading-tight @3xl:text-xl tabular-nums">
              {tile.text(stats)}
              {isLeader(key) && <Crown className="size-4 shrink-0 text-warning" strokeWidth={3} aria-label="Leader" />}
            </p>
          </div>
        )
      })}
    </div>
  )
}
