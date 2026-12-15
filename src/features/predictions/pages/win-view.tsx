import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { FormAlert } from '#/features/auth/components/form-alert'
import { MatchSettingsPanel } from '../components/match-settings-panel'
import { OddsPanel } from '../components/odds-panel'
import { PredictionChart } from '../components/prediction-chart'
import type { ChartCurve } from '../components/prediction-chart'
import { ModelsTable, PairsTable, PlayersTable } from '../components/prediction-tables'
import { WeightsPanel } from '../components/weights-panel'
import { betaCurve } from '../lib/curve'
import type { PlayerForm } from '../lib/types'
import { createWinEngine, WIN_WEIGHTS } from '../lib/win'
import { winInputFor } from '../lib/win/input'
import type { WinModelId, WinWeights } from '../lib/win'
import { useWinRecords } from '../hooks/use-prediction'

const BLEND_COLOR = '#EF4444'
const MODEL_COLORS: Record<WinModelId, string> = { overall: '#94A3B8', headToHead: '#CBD5E1', elo: '#64748B', legRecord: '#FDBA74', legHeadToHead: '#FCA5A5' }

interface Props {
  sidebar: (extra: ReactNode) => ReactNode
  ids: string[]
  colors: ReadonlyMap<string, string>
  lastMatches: number
  startingScore: number | null
}

/** WIN nézet: ki nyeri a meccset (két játékos egymás ellen). */
export function WinView({ sidebar, ids, colors, lastMatches, startingScore }: Props) {
  const [weights, setWeights] = useState<WinWeights>({ ...WIN_WEIGHTS })
  const [showModels, setShowModels] = useState(true)
  const [margin, setMargin] = useState(0.08)
  const [legsToWin, setLegsToWin] = useState(2)
  const [pairIds, setPairIds] = useState<{ a: string | null; b: string | null }>({ a: null, b: null })

  const records = useWinRecords(ids, lastMatches, startingScore)

  const players = useMemo(() => (records.data?.players ?? []).filter((p) => colors.has(p.id)), [records.data, colors])
  const pairs = records.data?.pairs ?? []

  // A vizsgált pár: ha nincs kézzel választva (vagy már nincs kijelölve), az első két kijelölt játékos.
  const a: PlayerForm | undefined = players.find((p) => p.id === pairIds.a) ?? players.at(0)
  const b: PlayerForm | undefined = players.find((p) => p.id === pairIds.b && p.id !== a?.id) ?? players.find((p) => p.id !== a?.id)

  const run = useMemo(() => {
    if (!a || !b) return null
    return createWinEngine(weights).run(winInputFor(a, b, pairs, legsToWin))
  }, [a, b, pairs, weights, legsToWin])

  const curves: ChartCurve[] = [
    ...players.map((p) => ({ id: `u-${p.id}`, label: p.name, color: colors.get(p.id) ?? '#fff', kind: 'user' as const, curve: betaCurve(1 + p.wins, 1 + p.losses) })),
    ...(showModels && run ? run.models.flatMap((m) => (m.result.curve ? [{ id: `m-${m.id}`, label: m.label, color: MODEL_COLORS[m.id as WinModelId], kind: 'model' as const, curve: m.result.curve }] : [])) : []),
    ...(run?.blended && a && b ? [{ id: 'blend', label: `${a.name}: chance to beat ${b.name}`, color: BLEND_COLOR, kind: 'blend' as const, curve: run.blended }] : []),
  ]

  const left = (
    <>
      <MatchSettingsPanel legsToWin={legsToWin} onLegsToWinChange={setLegsToWin} />
      {run && <WeightsPanel weights={weights} defaults={WIN_WEIGHTS} exportName="WIN_WEIGHTS" runs={run.models} onChange={(id, v) => setWeights((w) => ({ ...w, [id]: v }))} onReset={() => setWeights({ ...WIN_WEIGHTS })} />}
    </>
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      {sidebar(left)}

      <div className="min-w-0 space-y-6">
        <p className="text-sm text-muted-foreground">
          Each coloured curve is one player's win rate (how likely each value is, given their record). The thick red curve is the calculated chance that the first player beats the second, blended from the models.
        </p>

        {records.isError && <FormAlert message={records.error.message} />}
        {ids.length === 0 && <p className="brut rounded-2xl bg-card p-6 text-sm">Pick a user on the left to draw their win curve. Pick two or more to see the calculated curve.</p>}

        {players.length > 0 && (
          <section className="brut space-y-3 rounded-2xl bg-card p-4" aria-label="Chart">
            {a && b && (
              <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
                <PairSelect label="Player A" value={a.id} options={players} onChange={(id) => setPairIds((p) => ({ ...p, a: id }))} />
                <span>vs</span>
                <PairSelect label="Player B" value={b.id} options={players} onChange={(id) => setPairIds((p) => ({ ...p, b: id }))} />
                <label className="ml-auto flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={showModels} onChange={(e) => setShowModels(e.target.checked)} /> Show model curves
                </label>
              </div>
            )}
            <PredictionChart curves={curves} xLabel="win probability" />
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

        {run && a && b && <OddsPanel blended={run.blended} aName={a.name} bName={b.name} margin={margin} onMarginChange={setMargin} />}

        {players.length > 0 && (
          <section className="brut space-y-2 rounded-2xl bg-card p-4">
            <PlayersTable players={players} colors={colors} />
          </section>
        )}
        {pairs.length > 0 && (
          <section className="brut space-y-2 rounded-2xl bg-card p-4">
            <PairsTable players={players} pairs={pairs.filter((p) => colors.has(p.aId) && colors.has(p.bId))} />
          </section>
        )}
        {run && a && b ? (
          <section className="brut space-y-2 rounded-2xl bg-card p-4">
            <ModelsTable run={run} aName={a.name} bName={b.name} />
          </section>
        ) : (
          players.length === 1 && <p className="text-sm text-muted-foreground">Select a second user to calculate a win chance.</p>
        )}
      </div>
    </div>
  )
}

function PairSelect({ label, value, options, onChange }: { label: string; value: string; options: { id: string; name: string }[]; onChange: (id: string) => void }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="brut-sm rounded-lg bg-background px-2 py-1 text-sm">
      {options.map((o) => (
        <option key={o.id} value={o.id}>{o.name}</option>
      ))}
    </select>
  )
}
