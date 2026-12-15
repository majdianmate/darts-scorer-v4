import { curveStats } from '../lib/curve'
import { exact, totals } from '../lib/checkout/pool'
import { priorFor } from '../lib/checkout/prior'
import type { CheckoutPlayer, FinishCount } from '../lib/checkout/types'
import type { EngineRun } from '../lib/engine'

const pct = (x: number) => `${(x * 100).toFixed(1)}%`
const th = 'px-3 py-2 text-left text-[11px] font-black uppercase tracking-wide'
const td = 'px-3 py-2 font-mono text-xs'
const rate = (hits: number, attempts: number) => (attempts > 0 ? pct(hits / attempts) : '–')

interface Props {
  players: CheckoutPlayer[]
  runs: ReadonlyMap<string, EngineRun>
  colors: ReadonlyMap<string, string>
  target: number
  population: FinishCount[]
}

/** Játékosonként egy oszlop: a nyers számok a maradékról, a típusról és az összesről; alatta a modellek és a kevert görbe. */
export function CheckoutTable({ players, runs, colors, target, population }: Props) {
  const raw = players.map((p) => {
    const e = exact(p.byValue, target)
    const all = totals(p.byValue)
    return { p, e, all, prior: priorFor(p, population, target), run: runs.get(p.id) }
  })
  const lines: { label: string; bold?: boolean; value: (r: (typeof raw)[number]) => string }[] = [
    { label: `Visits at ${target}`, value: (r) => String(r.e.attempts) },
    { label: `Hits at ${target}`, value: (r) => String(r.e.hits) },
    { label: `Rate at ${target}`, value: (r) => rate(r.e.hits, r.e.attempts) },
    { label: `Everyone at ${target}`, value: (r) => (r.prior ? `${r.prior.population.hits} / ${r.prior.population.attempts} (${pct(r.prior.population.rate)})` : '–') },
    { label: 'Player vs everyone', value: (r) => (r.prior ? `×${r.prior.skill.toFixed(2)}` : '–') },
    { label: 'All checkable visits', value: (r) => String(r.all.attempts) },
    { label: 'All-checkout rate', value: (r) => rate(r.all.hits, r.all.attempts) },
  ]
  const modelRows = raw.at(0)?.run?.models ?? []

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max border-collapse">
        <thead>
          <tr className="border-b-2 border-foreground">
            <th className={th}>Checkout inputs</th>
            {raw.map(({ p }) => (
              <th key={p.id} className={th}>
                <span className="mr-1.5 inline-block size-2.5 rounded-full border border-foreground align-middle" style={{ background: colors.get(p.id) }} />
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.label} className="border-b border-border">
              <td className={`${td} font-bold`}>{l.label}</td>
              {raw.map((r) => (
                <td key={r.p.id} className={td}>{l.value(r)}</td>
              ))}
            </tr>
          ))}
          {modelRows.map((m, i) => (
            <tr key={m.id} className={`border-b border-border ${i === 0 ? 'border-t-2 border-t-foreground' : ''}`}>
              <td className={`${td} font-bold`}>{m.label} <span className="font-normal text-muted-foreground">(w {m.weight.toFixed(1)})</span></td>
              {raw.map((r) => {
                const mm = r.run?.models.find((x) => x.id === m.id)
                const s = mm?.result.curve ? curveStats(mm.result.curve) : null
                return (
                  <td key={r.p.id} className={td}>
                    {s ? `${pct(s.mean)} (${pct(s.low)} – ${pct(s.high)})` : '–'}
                    <span className="block text-[10px] text-muted-foreground">{mm?.result.inputs.map((i2) => i2.value).join(' · ')}</span>
                  </td>
                )
              })}
            </tr>
          ))}
          <tr className="border-t-2 border-foreground bg-muted">
            <td className={`${td} font-black`}>Blended</td>
            {raw.map((r) => {
              const s = r.run?.blended ? curveStats(r.run.blended) : null
              return (
                <td key={r.p.id} className={`${td} font-black`}>
                  {s ? `${pct(s.mean)} (${pct(s.low)} – ${pct(s.high)})` : 'no data'}
                </td>
              )
            })}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
