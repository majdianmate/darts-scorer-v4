import { curveStats } from '../lib/curve'
import type { Curve } from '../lib/curve'
import { computeOdds, DEFAULT_MAX_ODDS } from '../lib/odds'
import type { SideOdds } from '../lib/odds'

interface Props {
  blended: Curve | null
  aName: string
  bName: string
  margin: number
  onMarginChange: (margin: number) => void
  /** A panel címe (alapból Odds). */
  title?: string
  /** A bizonytalanság terhe (0–1); ha meg van adva, külön csúszka jelenik meg hozzá. */
  loading?: number
  onLoadingChange?: (loading: number) => void
}

const odds = (x: number) => x.toFixed(2)

/** A kevert görbe átlagából számolt szorzók mindkét kimenetelre; a margó (és a bizonytalanság terhe) csúszkával állítható. */
export function OddsPanel({ blended, aName, bName, margin, onMarginChange, title = 'Odds', loading = 0, onLoadingChange }: Props) {
  const result = blended ? computeOdds(curveStats(blended), margin, loading) : null
  return (
    <section className="brut space-y-4 rounded-2xl bg-card p-4" aria-label="Odds">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-black uppercase">{title}</h2>
        <div className="flex flex-wrap items-center gap-4">
          {onLoadingChange && (
            <label className="flex items-center gap-2 text-xs font-bold">
              Uncertainty
              <input type="range" min={0} max={1} step={0.05} value={loading} onChange={(e) => onLoadingChange(Number(e.target.value))} aria-label="Uncertainty load" />
              <span className="w-10 font-mono">{Math.round(loading * 100)}%</span>
            </label>
          )}
          <label className="flex items-center gap-2 text-xs font-bold">
            Margin
            <input type="range" min={0} max={0.15} step={0.005} value={margin} onChange={(e) => onMarginChange(Number(e.target.value))} aria-label="Margin" />
            <span className="w-12 font-mono">{(margin * 100).toFixed(1)}%</span>
          </label>
        </div>
      </div>
      {result ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Side name={aName} side={result.a} />
          <Side name={bName} side={result.b} />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No model has data for this pair.</p>
      )}
      <p className="text-[11px] text-muted-foreground">
        Fair = 1 / chance (no margin). Offered = 1 / (priced chance × (1 + margin)), where the priced chance leans towards the top of the 90% range by the Uncertainty share: the less data, the lower the odds. Range = fair odds at the edges of the 90% range. Odds are capped at {DEFAULT_MAX_ODDS}.
      </p>
    </section>
  )
}

function Side({ name, side }: { name: string; side: SideOdds }) {
  return (
    <div className="brut-sm space-y-2 rounded-xl bg-muted p-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate font-bold">{name}</span>
        <span className="font-mono text-xs text-muted-foreground">{(side.probability * 100).toFixed(1)}% chance</span>
      </div>
      <div className="flex items-end gap-4">
        <div>
          <div className="text-[10px] font-black uppercase text-muted-foreground">Offered</div>
          <div className="font-mono text-3xl font-black">
            {odds(side.offered)}
            {side.capped ? '+' : ''}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-black uppercase text-muted-foreground">Fair</div>
          <div className="font-mono text-lg font-bold">{odds(side.fair)}</div>
        </div>
      </div>
      <div className="font-mono text-xs text-muted-foreground">
        Range {odds(side.fairWorst)} – {odds(side.fairBest)}
      </div>
    </div>
  )
}
