import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { FormAlert } from '#/features/auth/components/form-alert'
import type { OutMode } from '#/features/match/engine/checkout'
import { CheckoutProfileChart } from '../components/checkout-profile-chart'
import { CheckoutTable } from '../components/checkout-tables'
import { OddsPanel } from '../components/odds-panel'
import { PredictionChart } from '../components/prediction-chart'
import type { ChartCurve } from '../components/prediction-chart'
import { WeightsPanel } from '../components/weights-panel'
import { CHECKOUT_WEIGHTS, createCheckoutEngine } from '../lib/checkout'
import type { CheckoutModelId, CheckoutWeights } from '../lib/checkout'
import { populationProfile } from '../lib/checkout/prior'
import { checkoutProfile, isCheckable, maxCheckout } from '../lib/checkout/profile'
import { quantile } from '../lib/curve'
import type { EngineRun } from '../lib/engine'
import { useCheckoutRecords } from '../hooks/use-prediction'

const CHIPS = [32, 40, 60, 80, 100, 121, 141, 170] as const
const MODEL_COLORS: Record<CheckoutModelId, string> = { exact: '#CBD5E1' }
const OUT_LABELS: Record<OutMode, string> = { DOUBLE: 'Double out', STRAIGHT: 'Straight out', MASTER: 'Master out' }
const field = 'brut-sm mt-1 w-full rounded-lg bg-background px-2 py-1.5 font-mono text-sm'

interface Props {
  sidebar: (extra: ReactNode) => ReactNode
  ids: string[]
  colors: ReadonlyMap<string, string>
  lastMatches: number
  startingScore: number | null
}

/** CHECKOUT nézet: egy játékos mekkora eséllyel száll ki egy adott maradékról (egy körben, 3 nyíllal). */
export function CheckoutView({ sidebar, ids, colors, lastMatches, startingScore }: Props) {
  const [targetText, setTargetText] = useState('40')
  const [outMode, setOutMode] = useState<OutMode>('DOUBLE')
  const [weights, setWeights] = useState<CheckoutWeights>({ ...CHECKOUT_WEIGHTS })
  const [margin, setMargin] = useState(0.08)
  const [loading, setLoading] = useState(0.5)
  const [showModels, setShowModels] = useState(true)
  const [focusId, setFocusId] = useState<string | null>(null)
  const [showBand, setShowBand] = useState(true)
  const [showPopulation, setShowPopulation] = useState(true)

  const records = useCheckoutRecords(ids, lastMatches, startingScore, outMode)
  const players = useMemo(() => (records.data?.players ?? []).filter((p) => colors.has(p.id)), [records.data, colors])
  const population = useMemo(() => records.data?.population ?? [], [records.data])

  const target = Number(targetText)
  const valid = isCheckable(target, outMode)

  const engine = useMemo(() => createCheckoutEngine(weights), [weights])
  const runs = useMemo(() => {
    const map = new Map<string, EngineRun>()
    if (valid) for (const p of players) map.set(p.id, engine.run({ target, outMode, player: p, population }))
    return map
  }, [engine, players, target, outMode, valid, population])

  const profiles = useMemo(() => players.map((p) => ({ id: p.id, name: p.name, color: colors.get(p.id) ?? '#fff', points: checkoutProfile(engine, p, outMode, population) })), [engine, players, colors, outMode, population])
  const populationLine = useMemo(() => populationProfile(population, outMode, maxCheckout(outMode)), [population, outMode])

  const focus = players.find((p) => p.id === focusId) ?? players.at(0)
  const focusRun = focus ? runs.get(focus.id) : undefined

  const curves: ChartCurve[] = [
    ...(showModels && focus && focusRun
      ? focusRun.models.flatMap((m) => (m.result.curve ? [{ id: `m-${m.id}`, label: `${focus.name}: ${m.label}`, color: MODEL_COLORS[m.id as CheckoutModelId], kind: 'model' as const, curve: m.result.curve }] : []))
      : []),
    ...players.flatMap((p) => {
      const blended = runs.get(p.id)?.blended
      return blended ? [{ id: `b-${p.id}`, label: p.name, color: colors.get(p.id) ?? '#fff', kind: 'blend' as const, curve: blended }] : []
    }),
  ]
  // A checkout-esélyek többnyire alacsonyak: a tengelyt a görbék (99,5%-os) végéig nagyítjuk, 10%-os lépésekben.
  const xMax = curves.length ? Math.min(1, Math.max(0.2, Math.ceil(Math.max(...curves.map((c) => quantile(c.curve, 0.995))) * 10) / 10)) : 1

  const left = (
    <>
      <section className="brut space-y-4 rounded-2xl bg-card p-4" aria-label="Checkout">
        <h2 className="font-black uppercase">Checkout</h2>
        <label className="block text-sm font-bold">
          Remaining score
          <input type="number" min={2} max={maxCheckout(outMode)} value={targetText} onChange={(e) => setTargetText(e.target.value)} className={field} />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CHIPS.map((c) => (
            <button key={c} type="button" aria-pressed={target === c} onClick={() => setTargetText(String(c))} className={`brut-sm brut-press rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${target === c ? 'bg-warning text-black' : 'bg-card'}`}>
              {c}
            </button>
          ))}
        </div>
        <label className="block text-sm font-bold">
          Finish rule
          <select value={outMode} onChange={(e) => setOutMode(e.target.value as OutMode)} className={field}>
            {(Object.keys(OUT_LABELS) as OutMode[]).map((o) => (
              <option key={o} value={o}>
                {OUT_LABELS[o]}
              </option>
            ))}
          </select>
        </label>
        <p className="text-[11px] text-muted-foreground">Only matches played with this finish rule are counted.</p>
      </section>
      {focusRun && <WeightsPanel weights={weights} defaults={CHECKOUT_WEIGHTS} exportName="CHECKOUT_WEIGHTS" runs={focusRun.models} onChange={(id, v) => setWeights((w) => ({ ...w, [id]: v }))} onReset={() => setWeights({ ...CHECKOUT_WEIGHTS })} />}
    </>
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      {sidebar(left)}

      <div className="min-w-0 space-y-6">
        <p className="text-sm text-muted-foreground">
          For every score the player has ever started a visit on: the chance that they finish it in that single visit (three darts), from how many times they tried and how many times it worked. Scores they never tried have no estimate. Click a score to see its curve in detail.
        </p>

        {records.isError && <FormAlert message={records.error.message} />}
        {ids.length === 0 && <p className="brut rounded-2xl bg-card p-6 text-sm">Pick one or more users on the left.</p>}
        {players.length > 0 && players.every((p) => p.byValue.length === 0) && (
          <p className="brut rounded-2xl bg-card p-6 text-sm">
            No checkout visits found. Matches found with these filters: {players.map((p) => `${p.name} ${p.matchesFound}`).join(', ')}; played with this finish rule: {players.map((p) => `${p.name} ${p.matchesUsed}`).join(', ')}. Try another finish rule, starting score or "All" matches.
          </p>
        )}
        {!valid && <p className="brut rounded-2xl bg-card p-6 text-sm">{Number.isInteger(target) ? `${target} cannot be finished in one visit with this rule (too high, or a bogey number).` : `Enter a remaining score between 2 and ${maxCheckout(outMode)}.`}</p>}

        {profiles.length > 0 && (
          <section className="brut space-y-3 rounded-2xl bg-card p-4" aria-label="Checkout profile">
            <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
              <h2 className="font-black uppercase">Checkout chance by score</h2>
              <label className="ml-auto flex items-center gap-2 text-xs">
                <input type="checkbox" checked={showBand} onChange={(e) => setShowBand(e.target.checked)} /> Show 90% range for {focus?.name ?? '–'}
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={showPopulation} onChange={(e) => setShowPopulation(e.target.checked)} /> Show everyone's average
              </label>
            </div>
            <CheckoutProfileChart series={profiles} minX={2} maxX={maxCheckout(outMode)} selected={valid ? target : null} onSelect={(x) => setTargetText(String(x))} population={showPopulation ? populationLine : null} bandId={showBand ? (focus?.id ?? null) : null} />
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold">
              {profiles.map((p) => (
                <li key={p.id} className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-1.5 w-5 rounded" style={{ background: p.color }} />
                  {p.name} <span className="font-mono font-normal text-muted-foreground">({players.find((x) => x.id === p.id)?.matchesUsed ?? 0} matches, {players.find((x) => x.id === p.id)?.byValue.reduce((a, v) => a + v.attempts, 0) ?? 0} checkout visits)</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {valid && players.length > 0 && (
          <section className="brut space-y-3 rounded-2xl bg-card p-4" aria-label="Chart">
            <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
              <h2 className="font-black uppercase">Detail: finishing {target}</h2>
              {players.length > 1 && (
                <label className="flex items-center gap-2 text-xs">
                  Model curves for
                  <select value={focus?.id ?? ''} onChange={(e) => setFocusId(e.target.value)} className="brut-sm rounded-lg bg-background px-2 py-1 text-sm">
                    {players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="ml-auto flex items-center gap-2 text-xs">
                <input type="checkbox" checked={showModels} onChange={(e) => setShowModels(e.target.checked)} /> Show model curves
              </label>
            </div>
            <PredictionChart curves={curves} xLabel={`chance to finish ${target}`} xMax={xMax} />
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold">
              {curves.map((c) => (
                <li key={c.id} className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-1.5 w-5 rounded" style={{ background: c.color }} />
                  {c.label}
                </li>
              ))}
            </ul>
          </section>
        )}

        {valid &&
          players.map((p) => (
            <OddsPanel key={p.id} title={`Odds: ${p.name}`} blended={runs.get(p.id)?.blended ?? null} aName={`Finishes ${target}`} bName="Misses" margin={margin} onMarginChange={setMargin} loading={loading} onLoadingChange={setLoading} />
          ))}

        {valid && players.length > 0 && (
          <section className="brut space-y-2 rounded-2xl bg-card p-4">
            <CheckoutTable players={players} runs={runs} colors={colors} target={target} population={population} />
          </section>
        )}
      </div>
    </div>
  )
}
