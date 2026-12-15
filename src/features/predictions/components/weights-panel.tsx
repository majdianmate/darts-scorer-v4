import { useState } from 'react'
import type { ModelRun } from '../lib/engine'

interface Props {
  weights: Record<string, number>
  /** Az alapértékek (a kódban rögzítettek): a "Default" sor ezt írja ki. */
  defaults: Record<string, number>
  /** A kimásolt kód változóneve (pl. "WIN_WEIGHTS"). */
  exportName: string
  runs: ModelRun[]
  onChange: (id: string, value: number) => void
  onReset: () => void
}

/** A modellek súlyai csúszkákkal; a "Copy as code" a beállított értékeket a kódba illeszthető formában másolja ki. */
export function WeightsPanel({ weights, defaults, exportName, runs, onChange, onReset }: Props) {
  const [copied, setCopied] = useState(false)
  const snippet = `export const ${exportName} = {\n${Object.entries(weights)
    .map(([k, v]) => `  ${k}: ${v},`)
    .join('\n')}\n} as const`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="brut space-y-4 rounded-2xl bg-card p-4" aria-label="Model weights">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-black uppercase">Model weights</h2>
        <div className="flex gap-2">
          <button type="button" onClick={onReset} className="brut-sm brut-press rounded-lg bg-card px-3 py-1 text-xs font-bold">Reset</button>
          <button type="button" onClick={copy} className="brut-sm brut-press rounded-lg bg-warning px-3 py-1 text-xs font-bold text-black">{copied ? 'Copied!' : 'Copy as code'}</button>
        </div>
      </div>
      <ul className="space-y-3">
        {runs.map((r) => {
          const value = weights[r.id] ?? 0
          return (
            <li key={r.id} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={`w-${r.id}`} className="text-sm font-bold">{r.label}</label>
                <span className="font-mono text-xs">
                  {value.toFixed(1)}
                  <span className="text-muted-foreground"> · share {(r.share * 100).toFixed(0)}%</span>
                </span>
              </div>
              <input id={`w-${r.id}`} type="range" min={0} max={5} step={0.1} value={value} onChange={(e) => onChange(r.id, Number(e.target.value))} className="w-full accent-current" />
              <p className="text-xs text-muted-foreground">
                {r.description}
                {r.result.curve === null && <span className="font-bold"> No data: skipped. {r.result.note}</span>}
              </p>
            </li>
          )
        })}
      </ul>
      <p className="text-[11px] text-muted-foreground">Default (in code): {Object.entries(defaults).map(([k, v]) => `${k} ${v}`).join(' · ')}. Weight 0 turns a model off; models without data are skipped and the rest are renormalized.</p>
    </section>
  )
}
