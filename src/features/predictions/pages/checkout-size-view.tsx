import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { FormAlert } from '#/features/auth/components/form-alert'
import { OddsPanel } from '../components/odds-panel'
import { PredictionChart } from '../components/prediction-chart'
import { legsWonDistribution, KIND_OPS, OFFER_BAND, OP_LABELS, describeMarket, marketCurve, populationMassParams, prepareLegs, regionMassParams, regionShares, resolveMarket } from '../lib/checkout/size'
import type { Kind, Op } from '../lib/checkout/size'
import { betaCurve, curveStats, quantile } from '../lib/curve'
import { computeOdds } from '../lib/odds'
import { strengthCurve } from '../lib/win/strength'
import { useCheckoutRecords, useWinRecords } from '../hooks/use-prediction'

const FIELD = 'brut-sm mt-1 w-full rounded-lg bg-background px-2 py-1.5 font-mono text-sm'
const th = 'px-3 py-2 text-left text-[11px] font-black uppercase tracking-wide'
const td = 'px-3 py-2 font-mono text-xs'
const pct = (x: number) => `${(x * 100).toFixed(1)}%`

interface Props {
  sidebar: (extra: ReactNode) => ReactNode
  ids: string[]
  colors: ReadonlyMap<string, string>
  lastMatches: number
  startingScore: number | null
}

/** CHECKOUT SIZE nézet: küszöbös piacok a kiszálló méretére ("legalább egy kiszálló 100 alatt", "legnagyobb kiszálló 100+" ...). */
export function CheckoutSizeView({ sidebar, ids, colors, lastMatches, startingScore }: Props) {
  const [kind, setKind] = useState<Kind>('any')
  const [opRaw, setOp] = useState<Op>('<')
  const [xText, setXText] = useState('100')
  const [legsToWin, setLegsToWin] = useState(2)
  const [playerId, setPlayerId] = useState<string | null>(null)
  const [opponentId, setOpponentId] = useState<string>('none')
  const [margin, setMargin] = useState(0.08)
  const [loading, setLoading] = useState(0.5)
  const [showEveryone, setShowEveryone] = useState(true)

  const checkout = useCheckoutRecords(ids, lastMatches, startingScore, 'DOUBLE')
  const win = useWinRecords(ids, lastMatches, startingScore)

  const players = useMemo(() => (checkout.data?.players ?? []).filter((p) => colors.has(p.id)), [checkout.data, colors])
  const population = useMemo(() => checkout.data?.population ?? [], [checkout.data])
  const forms = win.data?.players

  const player = players.find((p) => p.id === playerId) ?? players.at(0)
  const opponent = opponentId === 'none' ? undefined : players.find((p) => p.id === opponentId && p.id !== player?.id)
  const op: Op = KIND_OPS[kind].includes(opRaw) ? opRaw : '>='
  const x = Number(xText)
  const validX = Number.isInteger(x) && x >= 2 && x <= 170
  const market = useMemo(() => ({ kind, op, x }), [kind, op, x])

  const legCurve = useMemo(() => {
    const own = player ? forms?.find((f) => f.id === player.id) : undefined
    if (!own || own.legWins + own.legLosses === 0) return null
    const oppForm = opponent ? forms?.find((f) => f.id === opponent.id) : undefined
    const ownCurve = betaCurve(1 + own.legWins, 1 + own.legLosses)
    return oppForm && oppForm.legWins + oppForm.legLosses > 0 ? strengthCurve(ownCurve, betaCurve(1 + oppForm.legWins, 1 + oppForm.legLosses)) : ownCurve
  }, [player, opponent, forms])
  const legs = useMemo(() => (legCurve ? prepareLegs(legCurve, legsToWin) : null), [legCurve, legsToWin])

  /** Egy piac görbéje és összefoglalója (null, ha nincs elég adat). */
  const evaluate = useMemo(() => {
    if (!player || !legs) return null
    return (m: { kind: Kind; op: Op; x: number }) => {
      const r = resolveMarket(m)
      const mass = regionMassParams(player, population, r.inRegion)
      if (!mass) return null
      const curve = marketCurve(legs, mass, r.negate)
      const popMass = populationMassParams(population, r.inRegion)
      const everyone = popMass ? marketCurve(legs, popMass, r.negate) : null
      return { curve, stats: curveStats(curve), everyone, everyoneMean: everyone ? curveStats(everyone).mean : null, shares: regionShares(player, population, r.inRegion) }
    }
  }, [player, population, legs])

  const current = validX && evaluate ? evaluate(market) : null

  const ladder = useMemo(() => {
    if (!evaluate) return []
    const xs = [...new Set([...Array.from({ length: 17 }, (_, i) => (i + 1) * 10), ...(validX ? [x] : [])])].sort((a, b) => a - b)
    return xs.flatMap((v) => {
      const e = evaluate({ kind, op, x: v })
      return e ? [{ x: v, stats: e.stats, everyoneMean: e.everyoneMean, odds: computeOdds(e.stats, margin, loading) }] : []
    })
  }, [evaluate, kind, op, x, validX, margin, loading])

  const own = player ? forms?.find((f) => f.id === player.id) : undefined
  const legMean = legCurve ? curveStats(legCurve).mean : null
  const legDist = legMean === null ? null : legsWonDistribution(legMean, legsToWin)
  const expectedLegs = legDist ? legDist.reduce((a, p, k) => a + p * k, 0) : null
  const color = (player && colors.get(player.id)) ?? '#2DD4BF'
  const xMax = current ? Math.min(1, Math.max(0.2, Math.ceil(quantile(current.curve, 0.995) * 10) / 10)) : 1

  const left = (
    <section className="brut space-y-4 rounded-2xl bg-card p-4" aria-label="Market">
      <h2 className="font-black uppercase">Market</h2>
      <label className="block text-sm font-bold">
        Player
        <select value={player?.id ?? ''} onChange={(e) => setPlayerId(e.target.value)} className={FIELD}>
          {players.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-bold">
        Opponent (for the leg chance)
        <select value={opponent?.id ?? 'none'} onChange={(e) => setOpponentId(e.target.value)} className={FIELD}>
          <option value="none">None (overall leg record)</option>
          {players
            .filter((p) => p.id !== player?.id)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
        </select>
      </label>
      <label className="block text-sm font-bold">
        Market
        <select value={kind} onChange={(e) => setKind(e.target.value as Kind)} className={FIELD}>
          <option value="any">At least one checkout …</option>
          <option value="highest">Highest checkout …</option>
        </select>
      </label>
      <div className="grid grid-cols-[5rem_1fr] gap-3">
        <label className="block text-sm font-bold">
          Is
          <select value={op} onChange={(e) => setOp(e.target.value as Op)} className={FIELD}>
            {KIND_OPS[kind].map((o) => (
              <option key={o} value={o}>
                {OP_LABELS[o]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-bold">
          Score
          <input type="number" min={2} max={170} value={xText} onChange={(e) => setXText(e.target.value)} className={FIELD} />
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
      <p className="text-[11px] text-muted-foreground">Double-out matches only. "Highest checkout" counts a match without any checkout as the lowest.</p>
    </section>
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      {sidebar(left)}

      <div className="min-w-0 space-y-6">
        <p className="text-sm text-muted-foreground">
          Markets on how big the player's checkouts are in a match. Two things decide the chance: how many legs the player wins (from the leg record, with the opponent if chosen), and how big their finishing scores usually are (their own successful checkouts, started from everyone's). The per-score checkout chances are not used here: any finish that fits the condition counts.
        </p>

        {(checkout.isError || win.isError) && <FormAlert message={checkout.error?.message ?? win.error?.message ?? ''} />}
        {ids.length === 0 && <p className="brut rounded-2xl bg-card p-6 text-sm">Pick one or more users on the left.</p>}
        {!validX && <p className="brut rounded-2xl bg-card p-6 text-sm">Enter a score between 2 and 170.</p>}
        {player && !legCurve && <p className="brut rounded-2xl bg-card p-6 text-sm">{player.name} has no legs in the counted matches yet.</p>}
        {player && legCurve && !current && validX && <p className="brut rounded-2xl bg-card p-6 text-sm">No checkout data to build this market from.</p>}

        {player && current && (
          <>
            <section className="brut space-y-3 rounded-2xl bg-card p-4" aria-label="Chart">
              <h2 className="font-black uppercase">{describeMarket(market, player.name, legsToWin)}</h2>
              <PredictionChart
                curves={[
                  { id: 'market', label: `${player.name}: chance of Yes`, color, kind: 'blend', curve: current.curve },
                  ...(showEveryone && current.everyone ? [{ id: 'everyone', label: 'Average player (same legs, everyone’s checkouts)', color: '#94A3B8', kind: 'model' as const, curve: current.everyone }] : []),
                ]}
                xLabel="chance that it happens"
                xMax={xMax}
              />
              <label className="flex items-center gap-2 text-xs font-bold">
                <input type="checkbox" checked={showEveryone} onChange={(e) => setShowEveryone(e.target.checked)} />
                Show the average player (dashed)
              </label>
              <p className="font-mono text-xs text-muted-foreground">
                Chance {pct(current.stats.mean)} (90% range {pct(current.stats.low)} – {pct(current.stats.high)})
                {legMean !== null && expectedLegs !== null ? ` · leg chance ${pct(legMean)} · expected legs won ${expectedLegs.toFixed(2)}${legDist ? ` · no leg won ${pct(legDist[0] ?? 0)}` : ''}` : ''}
                {own ? ` · legs ${own.legWins}–${own.legLosses}` : ''}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                Share of checkouts that fit: {player.name} {current.shares.own[0]}/{current.shares.own[1]}
                {current.shares.own[1] > 0 ? ` (${pct(current.shares.own[0] / current.shares.own[1])})` : ''} · everyone {current.shares.all[0]}/{current.shares.all[1]}
                {current.shares.all[1] > 0 ? ` (${pct(current.shares.all[0] / current.shares.all[1])})` : ''}
                {current.everyoneMean !== null ? ` · average player's chance ${pct(current.everyoneMean)}` : ''}
              </p>
            </section>

            <OddsPanel title="Odds" blended={current.curve} aName="Yes" bName="No" margin={margin} onMarginChange={setMargin} loading={loading} onLoadingChange={setLoading} />

            <section className="brut space-y-3 rounded-2xl bg-card p-4" aria-label="Odds ladder">
              <h2 className="font-black uppercase">Same market at other scores</h2>
              <p className="text-xs text-muted-foreground">
                {OP_LABELS[op]} X for every X, {kind === 'any' ? 'at least one checkout' : 'highest checkout'}. The offering rule only shows lines where Yes is between {Math.round(OFFER_BAND.min * 100)}% and {Math.round(OFFER_BAND.max * 100)}%.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-max border-collapse">
                  <thead>
                    <tr className="border-b-2 border-foreground">
                      <th className={th}>Score</th>
                      <th className={th}>Chance</th>
                      <th className={th}>Average player</th>
                      <th className={th}>90% range</th>
                      <th className={th}>Yes</th>
                      <th className={th}>No</th>
                      <th className={th}>Offer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ladder.map((r) => {
                      const m = r.stats.mean
                      const verdict = m < OFFER_BAND.min ? 'too rare' : m > OFFER_BAND.max ? 'too likely' : 'ok'
                      return (
                        <tr key={r.x} className={`border-b border-border ${r.x === x ? 'bg-muted' : ''}`}>
                          <td className={`${td} font-bold`}>{OP_LABELS[op]} {r.x}</td>
                          <td className={td}>{pct(m)}</td>
                          <td className={td}>{r.everyoneMean === null ? '–' : pct(r.everyoneMean)}</td>
                          <td className={td}>{pct(r.stats.low)} – {pct(r.stats.high)}</td>
                          <td className={td}>
                            {r.odds.a.offered.toFixed(2)}
                            {r.odds.a.capped ? '+' : ''}
                          </td>
                          <td className={td}>
                            {r.odds.b.offered.toFixed(2)}
                            {r.odds.b.capped ? '+' : ''}
                          </td>
                          <td className={`${td} ${verdict === 'ok' ? '' : 'text-muted-foreground'}`}>{verdict}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
