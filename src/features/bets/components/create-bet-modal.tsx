import { ArrowRight, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Dialog } from '#/features/match/components/dialog'
import { cn } from '#/lib/utils'
import { useCreateBet, usePreviewBet } from '../hooks/use-bet-actions'
import { encodeScore, METRICS } from '../lib/claim'
import type { Metric, Op } from '../lib/claim'
import type { CatalogEntry } from '../server/match-context'
import { HatchTile } from './hatch-tile'
import { ChartAxis, ModelChart } from './model-chart'

const pct = (x: number) => `${Math.round(x * 100)}%`
const OP_TEXT: Record<Op, string> = { '>=': 'At least (≥)', '>': 'More than (>)', '=': 'Exactly (=)', '<=': 'At most (≤)', '<': 'Less than (<)' }
const KIND_TEXT = { MATCH: 'Whole match', TEAM: 'Team', PLAYER: 'Player' } as const
const field = 'mt-box-sm w-full bg-card px-3 py-3 font-bold text-foreground'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-black">{label}</span>
      {children}
    </label>
  )
}

interface Props {
  matchId: string
  matchTitle: string
  catalog: CatalogEntry[]
  /** Az újonnan létrehozott (vagy már meglévő) fogadás azonosítója: a lista erre ugrik. */
  onCreated: (betId: string) => void
  onClose: () => void
}

/** Új fogadás: Who / Statistic / Condition / Target, élő előnézettel (esély, szorzók, görbe). */
export function CreateBetModal({ matchId, matchTitle, catalog, onCreated, onClose }: Props) {
  const [who, setWho] = useState(0)
  const entry = catalog.at(who)
  const [metric, setMetric] = useState<Metric>(entry?.metrics.at(0) ?? 'HIGHEST_CHECKOUT')
  const def = METRICS[metric]
  const [op, setOp] = useState<Op>(def.ops.at(0) ?? '>=')
  const [line, setLine] = useState(def.start)
  const [score, setScore] = useState<[number, number]>([2, 0])
  const [showChart, setShowChart] = useState(false)

  const preview = usePreviewBet()
  const create = useCreateBet()

  const pickMetric = (m: Metric) => {
    setMetric(m)
    setOp(METRICS[m].ops.includes(op) ? op : (METRICS[m].ops.at(0) ?? '>='))
    setLine(METRICS[m].start)
  }
  const pickWho = (i: number) => {
    setWho(i)
    const next = catalog.at(i)
    const first = next?.metrics.at(0)
    if (first && !next?.metrics.includes(metric)) pickMetric(first)
  }

  const request = useMemo(() => {
    if (!entry) return null
    const isScore = metric === 'FINAL_SCORE'
    return {
      matchId,
      kind: entry.kind,
      subjectId: entry.id ?? undefined,
      metric,
      op: isScore ? ('=' as const) : def.numeric ? op : undefined,
      line: isScore ? encodeScore(score[0], score[1]) : def.numeric ? line : undefined,
    }
  }, [entry, matchId, metric, op, line, score, def.numeric])

  // Élő előnézet: a beállítások változása után rövid várakozással
  const { mutate: run } = preview
  useEffect(() => {
    if (!request) return
    const t = setTimeout(() => run(request), 350)
    return () => clearTimeout(t)
  }, [request, run])

  const data = preview.data
  const blocked = !data || preview.isPending || data.unavailable !== null

  return (
    <Dialog title="Create a match bet" onClose={onClose} tone="bg-card text-foreground">
      <div className="max-h-[80vh] space-y-5 overflow-y-auto p-5">
        <p className="font-bold text-muted-foreground">{matchTitle} · Predict a result, then preview the odds.</p>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Who is this bet about?">
            <select className={field} value={who} onChange={(e) => pickWho(Number(e.target.value))}>
              {catalog.map((c, i) => <option key={`${c.kind}-${c.id ?? 'm'}`} value={i}>{c.kind === 'MATCH' ? KIND_TEXT.MATCH : `${c.name} · ${KIND_TEXT[c.kind]}`}</option>)}
            </select>
          </Field>
          <Field label="Statistic">
            <select className={field} value={metric} onChange={(e) => pickMetric(e.target.value as Metric)}>
              {(entry?.metrics ?? []).map((m) => <option key={m} value={m}>{METRICS[m].label}</option>)}
            </select>
          </Field>
          {metric === 'FINAL_SCORE' ? (
            <div className="sm:col-span-2">
              <Field label="Final score (legs, first side – second side)">
                <div className="flex items-center gap-3">
                  {[0, 1].map((i) => (
                    <span key={i} className="flex flex-1 items-center gap-3">
                      {i === 1 && <span className="font-black">–</span>}
                      <input
                        type="number"
                        min={0}
                        max={21}
                        value={score[i]}
                        onChange={(e) => setScore((s) => (i === 0 ? [Math.max(0, Number(e.target.value) || 0), s[1]] : [s[0], Math.max(0, Number(e.target.value) || 0)]))}
                        className={cn(field, 'text-center font-mono')}
                      />
                    </span>
                  ))}
                </div>
              </Field>
            </div>
          ) : (
            def.numeric && (
              <>
                <Field label="Condition">
                  <select className={field} value={op} onChange={(e) => setOp(e.target.value as Op)}>
                    {def.ops.map((o) => <option key={o} value={o}>{OP_TEXT[o]}</option>)}
                  </select>
                </Field>
                <Field label="Target">
                  <input type="number" inputMode="decimal" step={def.step} min={def.min} max={def.max} value={line} onChange={(e) => setLine(Math.min(def.max, Math.max(def.min, Number(e.target.value) || 0)))} className={cn(field, 'font-mono')} />
                </Field>
              </>
            )
          )}
        </div>

        <div className="mt-box bg-background p-5">
          <p className="font-mono text-xs font-black uppercase tracking-wider text-muted-foreground">Bet preview</p>
          {preview.error ? (
            <p className="mt-2 font-bold">{preview.error.message}</p>
          ) : !data ? (
            <p className="mt-2 font-bold text-muted-foreground">Calculating…</p>
          ) : (
            <>
              <p className="mt-3 text-2xl font-black uppercase leading-tight">{data.claim}</p>
              {data.unavailable ? (
                <p className="mt-3 font-bold">Not offered: {data.unavailable}.</p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-4">
                  <HatchTile label="Yes" className="py-4">×{data.yes.toFixed(2)}</HatchTile>
                  <HatchTile label="No" className="py-4">×{data.no.toFixed(2)}</HatchTile>
                </div>
              )}
              <p className="mt-4 font-bold"><b>{pct(data.probability)} likely</b> · 90% range {pct(data.low)}–{pct(data.high)}</p>
              {data.existingBetId && !data.unavailable && <p className="mt-1 text-sm font-bold text-muted-foreground">This bet already exists — you will be taken to it.</p>}
              <button type="button" onClick={() => setShowChart((v) => !v)} aria-expanded={showChart} className="mt-3 inline-flex items-center gap-2 font-black underline">
                <ChevronRight className={cn('size-4', showChart && 'rotate-90')} /> See probability chart
              </button>
              {showChart && (
                <div className="mt-3">
                  <div className="mt-box-sm overflow-hidden bg-card"><ModelChart model={data.model} className="block w-full" /></div>
                  <ChartAxis />
                </div>
              )}
            </>
          )}
        </div>

        <p className="text-sm font-bold text-muted-foreground">Creating a bet is free and does not place a wager. Odds are locked when the bet is created.</p>

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className="mt-box-sm mt-press bg-background px-5 py-3 font-black">Cancel</button>
          <button
            type="button"
            disabled={blocked || create.isPending || !request}
            onClick={() => request && create.mutate(request, { onSuccess: (r) => { onCreated(r.betId); onClose() } })}
            className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-5 py-3 font-black uppercase text-[#1F2937] disabled:opacity-60"
          >
            {create.isPending ? 'Creating…' : data?.existingBetId ? 'Go to this bet' : 'Create bet & choose a side'} <ArrowRight className="size-4" strokeWidth={3} />
          </button>
        </div>
      </div>
    </Dialog>
  )
}
