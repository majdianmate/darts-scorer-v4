import { useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { FormAlert } from '#/features/auth/components/form-alert'
import { MarketBoard } from '../components/market-board'
import type { BoardRow } from '../components/market-board'
import { MarketBuilder } from '../components/market-builder'
import { OddsPanel } from '../components/odds-panel'
import { PredictionChart } from '../components/prediction-chart'
import { SimDiagnostics } from '../components/sim-diagnostics'
import { OFFER_BAND } from '../lib/checkout/size'
import { curveStats, quantile } from '../lib/curve'
import type { Curve, CurveStats } from '../lib/curve'
import { toLegCurve } from '../lib/match-length'
import { computeOdds } from '../lib/odds'
import { describeSimMarket, evalCurve, evaluateMarket, isValidMarket, marketId, suggestMarkets } from '../lib/sim/markets'
import type { Market, MarketEval } from '../lib/sim/markets'
import { prepareBase } from '../lib/sim/params'
import { hashSeed } from '../lib/sim/rng'
import { runSimulation } from '../lib/sim/run'
import type { SimResult } from '../lib/sim/run'
import { summarize } from '../lib/sim/summary'
import { createWinEngine } from '../lib/win'
import { winInputFor } from '../lib/win/input'
import { useSimulationRecords, useWinRecords } from '../hooks/use-prediction'

const FIELD = 'brut-sm mt-1 w-full rounded-lg bg-background px-2 py-1.5 font-mono text-sm'
const ACCURACY = {
  fast: { label: 'Fast (12k matches)', draws: 60, perDraw: 200 },
  normal: { label: 'Normal (48k matches)', draws: 120, perDraw: 400 },
  precise: { label: 'Precise (150k matches)', draws: 200, perDraw: 750 },
} as const
type Accuracy = keyof typeof ACCURACY
const FIRST = { A: 'Player A', B: 'Player B', random: 'Random (each match)' } as const
type First = keyof typeof FIRST

interface Props {
  sidebar: (extra: ReactNode) => ReactNode
  ids: string[]
  colors: ReadonlyMap<string, string>
  lastMatches: number
  startingScore: number | null
}

interface Evaluated {
  market: Market
  ev: MarketEval
  curve: Curve | null
  stats: CurveStats | null
}

interface Ran {
  sim: SimResult
  names: { a: string; b: string }
  signature: string
  /** A Win oldal átlagos győzelmi esélye az A játékosra, ugyanezzel a meccshosszal. */
  winPage: number
}

/** MARKETS nézet: egy meccs szimulációja két játékossal, és a rá fogadható piacok esélye és szorzója (egy közös szimulációból). */
export function MarketsView({ sidebar, ids, colors, lastMatches, startingScore }: Props) {
  const [pairIds, setPairIds] = useState<{ a: string | null; b: string | null }>({ a: null, b: null })
  const [legsToWin, setLegsToWin] = useState(2)
  const [start, setStart] = useState(startingScore ?? 501)
  const [first, setFirst] = useState<First>('random')
  const [accuracy, setAccuracy] = useState<Accuracy>('normal')
  const [seed, setSeed] = useState('1')
  const [margin, setMargin] = useState(0.08)
  const [loading, setLoading] = useState(0.5)
  const [hideUnoffered, setHideUnoffered] = useState(false)
  const [markets, setMarkets] = useState<Market[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [ran, setRan] = useState<Ran | null>(null)
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const cache = useRef<{ sim: SimResult | null; map: Map<string, Evaluated> }>({ sim: null, map: new Map() })

  const sim = useSimulationRecords(ids, lastMatches, startingScore)
  const win = useWinRecords(ids, lastMatches, startingScore)

  const forms = useMemo(() => (win.data?.players ?? []).filter((p) => colors.has(p.id)), [win.data, colors])
  const pairs = win.data?.pairs
  const a = forms.find((p) => p.id === pairIds.a) ?? forms.at(0)
  const b = forms.find((p) => p.id === pairIds.b && p.id !== a?.id) ?? forms.find((p) => p.id !== a?.id)
  const simA = sim.data?.players.find((p) => p.id === a?.id)
  const simB = sim.data?.players.find((p) => p.id === b?.id)

  const signature = JSON.stringify([a?.id, b?.id, legsToWin, start, first, accuracy, seed, lastMatches, startingScore])
  const stale = ran !== null && ran.signature !== signature

  async function run() {
    setError(null)
    if (!a || !b || !simA || !simB || !sim.data || !pairs) return
    const blended = createWinEngine().run(winInputFor(a, b, pairs, legsToWin)).blended
    if (!blended) {
      setError('The Win models have no data for this pair.')
      return
    }
    setRunning(true)
    setProgress(0)
    try {
      const result = await runSimulation(
        {
          setup: { legsToWin, startingScore: start, first },
          a: prepareBase(simA, sim.data.population),
          b: prepareBase(simB, sim.data.population),
          legCurve: toLegCurve(blended, legsToWin),
          draws: ACCURACY[accuracy].draws,
          perDraw: ACCURACY[accuracy].perDraw,
          seed: hashSeed(seed),
        },
        (done, total) => setProgress(done / total),
      )
      setRan({ sim: result, names: { a: a.name, b: b.name }, signature, winPage: curveStats(blended).mean })
      const kept = markets.filter((m) => isValidMarket(m, legsToWin))
      const next = kept.length > 0 ? kept : suggestMarkets(result)
      setMarkets(next)
      setSelectedId(next.length > 0 ? marketId(next[0]) : null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Simulation failed.')
    } finally {
      setRunning(false)
    }
  }

  /** Egy piac kiértékelése (gyorsítótárral: a szimulációnként egyszer). */
  const evaluated = useMemo(() => {
    if (!ran) return []
    if (cache.current.sim !== ran.sim) cache.current = { sim: ran.sim, map: new Map() }
    return markets.map((market): Evaluated => {
      const id = marketId(market)
      const hit = cache.current.map.get(id)
      if (hit) return hit
      const ev = evaluateMarket(ran.sim, market)
      const curve = evalCurve(ev)
      const value: Evaluated = { market, ev, curve, stats: curve ? curveStats(curve) : null }
      cache.current.map.set(id, value)
      return value
    })
  }, [ran, markets])

  const rows: BoardRow[] = useMemo(() => {
    if (!ran) return []
    const firstKey = new Map<string, number>()
    return evaluated.flatMap((e, i): BoardRow[] => {
      if (!e.stats) return []
      const key = e.ev.key
      const sameAs = firstKey.get(key) ?? null
      if (sameAs === null) firstKey.set(key, i + 1)
      const odds = computeOdds(e.stats, margin, loading)
      const status = e.stats.mean < OFFER_BAND.min ? 'too rare' : e.stats.mean > OFFER_BAND.max ? 'too likely' : 'ok'
      return [{ id: marketId(e.market), label: describeSimMarket(e.market, ran.names), probability: e.stats.mean, low: e.stats.low, high: e.stats.high, yes: odds.a, no: odds.b, status, voidShare: e.ev.voidShare, sameAs }]
    })
  }, [evaluated, ran, margin, loading])

  const shown = hideUnoffered ? rows.filter((r) => r.status === 'ok') : rows
  const selected = evaluated.find((e) => marketId(e.market) === selectedId)
  const summary = ran ? summarize(ran.sim) : null
  const winEv = ran ? evaluateMarket(ran.sim, { kind: 'winner', subject: 'A', op: '=', x: 0, y: 0 }) : null
  const pickColor = selected?.market.subject === 'B' ? b : a
  const color = (pickColor && colors.get(pickColor.id)) ?? '#2DD4BF'
  const xMax = selected?.curve ? Math.min(1, Math.max(0.2, Math.ceil(quantile(selected.curve, 0.995) * 10) / 10)) : 1

  const left = (
    <section className="brut space-y-4 rounded-2xl bg-card p-4" aria-label="Match setup">
      <h2 className="font-black uppercase">Match</h2>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-bold">
          Player A
          <select value={a?.id ?? ''} onChange={(e) => setPairIds((p) => ({ ...p, a: e.target.value }))} className={FIELD}>
            {forms.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-bold">
          Player B
          <select value={b?.id ?? ''} onChange={(e) => setPairIds((p) => ({ ...p, b: e.target.value }))} className={FIELD}>
            {forms.filter((p) => p.id !== a?.id).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-sm font-bold">
        Match length
        <select value={legsToWin} onChange={(e) => setLegsToWin(Number(e.target.value))} className={FIELD}>
          {Array.from({ length: 11 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              First to {n} ({n === 1 ? 'single leg' : `best of ${2 * n - 1}`})
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-bold">
          Starting score
          <select value={start} onChange={(e) => setStart(Number(e.target.value))} className={FIELD}>
            {[301, 501, 701, 1001].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-bold">
          Throws first
          <select value={first} onChange={(e) => setFirst(e.target.value as First)} className={FIELD}>
            {(Object.keys(FIRST) as First[]).map((f) => (
              <option key={f} value={f}>
                {FIRST[f]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-sm font-bold">
        Accuracy
        <select value={accuracy} onChange={(e) => setAccuracy(e.target.value as Accuracy)} className={FIELD}>
          {(Object.keys(ACCURACY) as Accuracy[]).map((k) => (
            <option key={k} value={k}>
              {ACCURACY[k].label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-bold">
        Seed
        <input value={seed} onChange={(e) => setSeed(e.target.value)} className={FIELD} />
      </label>
      <button type="button" disabled={running || !a || !b || !simA || !simB} onClick={() => void run()} className="brut-sm brut-press w-full rounded-xl bg-warning px-4 py-2 font-black uppercase text-black disabled:opacity-40">
        {running ? `Simulating… ${Math.round(progress * 100)}%` : 'Run simulation'}
      </button>
      <p className="text-[11px] text-muted-foreground">Double-out matches, 1 vs 1, no sets. A new run with the same inputs and seed gives the same numbers.</p>
    </section>
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      {sidebar(left)}

      <div className="min-w-0 space-y-6">
        <p className="text-sm text-muted-foreground">
          One simulated world for the whole match: the legs are decided from the Win model's chance, and every other number (points, checkouts, darts) comes from the players' real visits in those legs. Every market below is just a question about the same simulated matches, so markets that mean the same event always get the same chance and odds.
        </p>

        {(sim.isError || win.isError) && <FormAlert message={sim.error?.message ?? win.error?.message ?? ''} />}
        {error && <FormAlert message={error} />}
        {forms.length < 2 && <p className="brut rounded-2xl bg-card p-6 text-sm">Pick two users on the left to simulate a match between them.</p>}
        {forms.length >= 2 && !ran && !running && <p className="brut rounded-2xl bg-card p-6 text-sm">Set up the match on the left and press “Run simulation”.</p>}
        {stale && <p className="brut rounded-2xl bg-warning p-3 text-sm font-bold text-black">The setup changed since the last run. Run the simulation again to update the numbers.</p>}

        {ran && summary && winEv && (
          <>
            <SimDiagnostics sim={ran.sim} summary={summary} names={ran.names} players={[simA, simB]} winPage={ran.winPage} winSim={winEv.probability} />

            <section className="brut space-y-4 rounded-2xl bg-card p-4" aria-label="Markets">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-black uppercase">Markets</h2>
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={hideUnoffered} onChange={(e) => setHideUnoffered(e.target.checked)} />
                    Only offerable ({Math.round(OFFER_BAND.min * 100)}–{Math.round(OFFER_BAND.max * 100)}%)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const next = suggestMarkets(ran.sim)
                      setMarkets(next)
                      setSelectedId(next.length > 0 ? marketId(next[0]) : null)
                    }}
                    className="brut-sm brut-press rounded-lg bg-background px-3 py-1"
                  >
                    Suggested lines
                  </button>
                  <button type="button" onClick={() => setMarkets([])} className="brut-sm brut-press rounded-lg bg-background px-3 py-1">
                    Clear
                  </button>
                </div>
              </div>
              <MarketBuilder
                names={ran.names}
                legsToWin={ran.sim.setup.legsToWin}
                onAdd={(m) => {
                  setMarkets((cur) => (cur.some((c) => marketId(c) === marketId(m)) ? cur : [...cur, m]))
                  setSelectedId(marketId(m))
                }}
              />
              <MarketBoard
                rows={shown}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onRemove={(id) => setMarkets((cur) => cur.filter((m) => marketId(m) !== id))}
              />
              <p className="text-[11px] text-muted-foreground">
                “Same event as #n”: every simulated match gives the same answer for both markets, so they share one chance and one set of odds. Checkout % = checkouts / visits that started from a finishable score (as in the match statistics); a match without such a visit is void for that market. Highest checkout counts 0 when nobody checked out.
              </p>
            </section>

            {selected?.curve && (
              <>
                <section className="brut space-y-3 rounded-2xl bg-card p-4" aria-label="Chart">
                  <h2 className="font-black uppercase">{describeSimMarket(selected.market, ran.names)}</h2>
                  <PredictionChart curves={[{ id: 'market', label: 'Chance of Yes', color, kind: 'blend', curve: selected.curve }]} xLabel="chance that it happens" xMax={xMax} />
                  {selected.stats && (
                    <p className="font-mono text-xs text-muted-foreground">
                      Chance {(selected.stats.mean * 100).toFixed(1)}% (90% range {(selected.stats.low * 100).toFixed(1)}% – {(selected.stats.high * 100).toFixed(1)}%) · {ran.sim.draws} draws × {ran.sim.perDraw} matches
                    </p>
                  )}
                </section>
                <OddsPanel title="Odds" blended={selected.curve} aName="Yes" bName="No" margin={margin} onMarginChange={setMargin} loading={loading} onLoadingChange={setLoading} />
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
