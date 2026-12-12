import { Crown } from 'lucide-react'
import type { StatsView } from '../lib/stats/stat-set'
import { STAT_TILES } from '../lib/stats-tiles'
import { Sparkline } from './sparkline'

/** A pontszám-oldal alján, a panel fejlécének gombjára kinyíló csapat-statisztikák. */
const STRIP = ['leg', 'prevLeg', 'game', 'first9', 'checkoutRate', '180']

interface Props {
  stats: StatsView | undefined
  isLeader: (tileKey: string) => boolean
  /** A csapat összes dobott pontja időrendben (a minigráfhoz). */
  scores: number[]
  accent: string
}

export function TeamDetails({ stats, isLeader, scores, accent }: Props) {
  return (
    <div className="tp-slide absolute inset-0 z-20 flex flex-col overflow-y-auto border-t-2 border-white/15 bg-[#080B11] text-white">
      <p className="px-5 pt-4 font-mono text-[11px] font-black uppercase tracking-[0.18em] text-white/50">Team stats · this leg &amp; match</p>
      {stats && (
        <div className="grid grid-cols-2 gap-px p-4 @md:grid-cols-3">
          {STRIP.map((key) => {
            const tile = STAT_TILES.find((t) => t.key === key)
            if (!tile) return null
            const lead = isLeader(key)
            return (
              <div key={key} className="min-w-0 border-2 border-white/15 px-3 py-2.5" style={lead ? { borderColor: accent } : undefined}>
                <p className="truncate font-mono text-[10px] font-black uppercase tracking-wider text-white/55">{tile.label}</p>
                <p className="tp-display flex items-center gap-2 truncate text-2xl tabular-nums">
                  {tile.text(stats)}
                  {lead && <Crown className="size-4 shrink-0 text-warning" strokeWidth={3} aria-label="Leader" />}
                </p>
              </div>
            )
          })}
        </div>
      )}
      <div className="mt-auto border-t-2 border-white/15">
        <p className="px-5 pt-3 font-mono text-[10px] font-black uppercase tracking-wider text-white/50">Visits</p>
        <Sparkline values={scores} fluid area height={64} className="block w-full" color={accent} />
      </div>
    </div>
  )
}
