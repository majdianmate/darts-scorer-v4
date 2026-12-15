import { ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import type { BetModel } from '../lib/bet-model'
import { ChartAxis, ModelChart } from './model-chart'

const pct = (x: number) => `${Math.round(x * 100)}%`

/** "Why these odds?": a modell görbéje, az esély és a 90%-os tartomány, a bizonyíték és a magyarázat. */
export function WhyPanel({ model, defaultLabel }: { model: BetModel | null; defaultLabel: string }) {
  const [how, setHow] = useState(false)
  const [hidden, setHidden] = useState(false)
  return (
    <section className="mt-box bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-black uppercase">Why these odds?</h3>
        {model && (
          <button type="button" onClick={() => setHidden((v) => !v)} className="inline-flex items-center gap-1 font-mono text-xs font-black uppercase text-muted-foreground">
            {hidden ? 'Show chart' : 'Hide chart'} {hidden ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
          </button>
        )}
      </div>
      {model ? (
        <>
          {!hidden && (
            <>
              <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs font-black">
                <span className="mt-box-sm inline-flex items-center gap-2 bg-muted px-2.5 py-1"><span className="inline-block h-1.5 w-6 rounded-sm bg-[#2DD4BF]" /> {model.label ?? defaultLabel}</span>
                {model.ref && (
                  <span className="mt-box-sm inline-flex items-center gap-2 bg-muted px-2.5 py-1"><span className="inline-block h-0 w-6 border-t-2 border-dashed border-current" /> Average player</span>
                )}
              </div>
              <div className="mt-box-sm mt-3 overflow-hidden bg-background text-foreground">
                <ModelChart model={model} className="block w-full" />
              </div>
              <ChartAxis />
              <p className="mt-2 text-sm font-bold text-muted-foreground">Across: the chance. Height: how strongly the data points to it. Shaded: 90% range.</p>
            </>
          )}
          <p className="mt-3 text-xl font-black uppercase leading-tight">
            {pct(model.p)} chance (90% range {pct(model.low)}–{pct(model.high)})
          </p>
          {model.evidence.length > 0 && (
            <div className="mt-2 space-y-1 text-sm font-black">
              {model.evidence.map((e) => <p key={e}>{e}</p>)}
            </div>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm font-bold text-muted-foreground">This older bet has no probability chart.</p>
      )}
      <button type="button" onClick={() => setHow((v) => !v)} aria-expanded={how} className="mt-box-sm mt-4 flex w-full items-center justify-between bg-card px-3 py-2.5 text-left font-mono text-xs font-black uppercase">
        How is this calculated? <ChevronDown className={how ? 'size-4 rotate-180' : 'size-4'} />
      </button>
      {how && (
        <p className="mt-3 text-sm font-bold text-muted-foreground">
          We replay this match thousands of times, visit by visit, using each player’s recent matches. The chance is how often the claim came true; the shaded range is how uncertain that number is. The multipliers are that chance plus a small house margin, and they are locked when the bet is created.
        </p>
      )}
    </section>
  )
}
