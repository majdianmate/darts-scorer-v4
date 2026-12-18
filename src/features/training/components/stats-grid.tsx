import { ArrowUp } from 'lucide-react'
import {
  biasLabel,
  fmtMm,
  fmtNum,
  fmtPct,
  SESSION_SIGMA_MIN,
} from '../lib/training'
import type { TrainingStats } from '../lib/training'
import { StatTile, labelCls } from './stat-tile'
import { cn } from '#/lib/utils'

/** A hat alap-szám, pontosan a Lovable-es csempékkel. A Bias nyila a javítás irányát mutatja. */
export function StatsGrid({ stats }: { stats: TrainingStats }) {
  const b = stats.bias
  // a javítás iránya = az eltolódás ellentéte (jobbra tolódsz → célozz balra); az ArrowUp felfelé néz
  const angle = b ? (Math.atan2(-b.rightMm, -b.upMm) * 180) / Math.PI : 0
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      <StatTile label="Darts thrown" value={stats.darts} />
      <StatTile label="Hit rate" value={fmtPct(stats.hitRate)} />
      <StatTile label="Avg score / dart" value={fmtNum(stats.avgScore)} />
      <StatTile
        label="Avg distance from aim"
        value={fmtMm(stats.avgDistMm)}
        title={
          stats.avgDistMm !== null
            ? `${(stats.avgDistMm / 10).toFixed(1)} cm`
            : ''
        }
      />
      <div className="brut-flat min-w-0 bg-card px-2.5 py-2">
        <p className={cn(labelCls, 'text-muted-foreground')}>Bias</p>
        {b ? (
          <p className="flex min-w-0 items-center gap-1.5 text-xs font-bold leading-tight">
            <ArrowUp
              className="h-4 w-4 shrink-0 text-turquoise"
              style={{ transform: `rotate(${angle}deg)` }}
            />
            <span data-testid="bias">{biasLabel(b)}</span>
          </p>
        ) : (
          <p className="flex min-w-0 items-center gap-1.5 text-xs font-bold leading-tight">
            <span className="num text-xl">—</span>
          </p>
        )}
      </div>
      <StatTile
        label="Spread σ"
        value={fmtMm(stats.sigmaMm)}
        title={
          stats.sigmaMm !== null
            ? `${(stats.sigmaMm / 10).toFixed(1)} cm`
            : `Shown from ${SESSION_SIGMA_MIN} darts`
        }
      />
    </div>
  )
}
