import { useMemo, useState } from 'react'
import { aimLabel } from '#/features/match/lib/board'
import type { AimTarget } from '#/features/match/lib/board'
import { cn } from '#/lib/utils'
import { analyze } from '../lib/analysis'
import {
  fmtMm,
  fmtNum,
  fmtPct,
  fmtDuration,
  isHit,
  roundsOf,
  sameTarget,
  SESSION_SIGMA_MIN,
} from '../lib/training'
import type { TrainingDart } from '../lib/training'
import { BarChart, HistogramChart, LineChart } from './charts'
import { ScatterBoard } from './scatter-board'
import type { ScatterColor } from './scatter-board'
import { SectionTitle, StatTile, labelCls } from './stat-tile'

const toggle = (on: boolean) =>
  cn(
    'brut-flat press px-3 py-1.5 font-mono text-[0.6rem] font-bold uppercase tracking-widest',
    on ? 'bg-turquoise text-on-accent' : 'bg-card',
  )

const TREND_TEXT = {
  improving:
    'Getting tighter — your darts landed closer to the aim as the session went on.',
  steady: 'Steady — your accuracy stayed about the same through the session.',
  worsening:
    'Getting looser — your darts drifted further from the aim late in the session (tiredness?).',
} as const

/** A teljes, részletes kiértékelés egy edzésről: számok, szórás-ábra és diagramok. Mind a kliensen számolódik. */
export function SessionReport({
  darts,
  targets,
  durationMs,
}: {
  darts: readonly TrainingDart[]
  targets: readonly AimTarget[]
  durationMs: number | null
}) {
  const [only, setOnly] = useState<AimTarget | null>(
    targets.length === 1 ? (targets.at(0) ?? null) : (targets.at(0) ?? null),
  )
  const [colorBy, setColorBy] = useState<ScatterColor>('hit')
  const [zoom, setZoom] = useState(false)
  const [allTargets, setAllTargets] = useState(targets.length === 0)

  const report = useMemo(() => analyze(darts, durationMs), [darts, durationMs])
  const rounds = useMemo(() => roundsOf(darts), [darts])
  const shown = useMemo(
    () =>
      allTargets || !only
        ? darts
        : darts.filter((d) => d.target && sameTarget(d.target, only)),
    [darts, allTargets, only],
  )
  const { stats, hitCi, radial, ellipse } = report
  const single = targets.length <= 1
  const sigmaShown = stats.sigmaMm !== null

  return (
    <div className="space-y-8">
      {/* Összegzés */}
      <section>
        <SectionTitle hint={`${stats.darts} darts · ${rounds.length} rounds`}>
          Summary
        </SectionTitle>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatTile
            label="Hit rate 95% range"
            value={hitCi ? `${fmtPct(hitCi.low)}–${fmtPct(hitCi.high)}` : '—'}
            sub="where your true rate likely is"
            className="sm:col-span-1"
          />
          <StatTile
            label="Median / P90 miss"
            value={
              radial
                ? `${radial.medianMm.toFixed(0)} / ${radial.p90Mm.toFixed(0)} mm`
                : '—'
            }
            sub={radial ? `worst ${radial.maxMm.toFixed(0)} mm` : undefined}
          />
          <StatTile
            label="Longest hit streak"
            value={report.longestHitStreak}
            sub="darts in a row"
          />
          <StatTile
            label="Consistent rounds"
            value={fmtPct(report.consistency)}
            sub="2+ hits in the round"
          />
          <StatTile
            label="Duration"
            value={durationMs !== null ? fmtDuration(durationMs) : '—'}
            sub={
              report.secondsPerDart !== null
                ? `${report.secondsPerDart.toFixed(0)} s / dart`
                : undefined
            }
          />
          <StatTile
            label="Best round"
            value={report.bestRound ? report.bestRound.total : '—'}
            sub={
              report.bestRound
                ? `round ${report.bestRound.round} · ${report.bestRound.hits} hits`
                : undefined
            }
          />
          <StatTile
            label="Worst round"
            value={report.worstRound ? report.worstRound.total : '—'}
            sub={
              report.worstRound
                ? `round ${report.worstRound.round} · ${report.worstRound.hits} hits`
                : undefined
            }
          />
          <StatTile
            label="Spread σx / σy"
            value={
              ellipse
                ? `${ellipse.sigmaXmm.toFixed(0)} / ${ellipse.sigmaYmm.toFixed(0)} mm`
                : '—'
            }
            sub={ellipse ? `correlation ${ellipse.rho.toFixed(2)}` : undefined}
          />
        </div>
        {report.trend ? (
          <p className="brut-sm mt-2 bg-card px-3 py-2 text-sm font-bold">
            {TREND_TEXT[report.trend.verdict]}{' '}
            <span className="font-mono text-xs text-muted-foreground">
              ({report.trend.slopeMmPerRound > 0 ? '+' : ''}
              {report.trend.slopeMmPerRound.toFixed(2)} mm per round)
            </span>
          </p>
        ) : null}
        {!sigmaShown ? (
          <p className="mt-2 font-mono text-xs font-bold text-muted-foreground">
            Spread (σ) appears from {SESSION_SIGMA_MIN} darts.
          </p>
        ) : null}
      </section>

      {/* Szórás-ábra */}
      <section>
        <SectionTitle hint="Cross = aim · dashed = 1σ and 2σ around your average landing">
          Scatter
        </SectionTitle>
        <div className="mb-2 flex flex-wrap gap-2">
          {!single ? (
            <>
              <button
                type="button"
                onClick={() => setAllTargets(false)}
                className={toggle(!allTargets)}
              >
                Only {only ? aimLabel(only) : 'this target'}
              </button>
              <button
                type="button"
                onClick={() => setAllTargets(true)}
                className={toggle(allTargets)}
              >
                Show all targets
              </button>
              {!allTargets
                ? targets.map((t) => (
                    <button
                      key={aimLabel(t)}
                      type="button"
                      onClick={() => setOnly(t)}
                      className={toggle(!!only && sameTarget(only, t))}
                    >
                      {aimLabel(t)}
                    </button>
                  ))
                : null}
            </>
          ) : null}
          <button
            type="button"
            onClick={() => setColorBy('hit')}
            className={toggle(colorBy === 'hit')}
          >
            Hit / miss
          </button>
          <button
            type="button"
            onClick={() => setColorBy('dart')}
            className={toggle(colorBy === 'dart')}
          >
            Dart 1 / 2 / 3
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => !z)}
            className={toggle(zoom)}
          >
            Zoom in
          </button>
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="brut bg-card p-2">
            <ScatterBoard
              darts={shown}
              targets={allTargets ? targets : only ? [only] : []}
              colorBy={colorBy}
              zoom={zoom && (allTargets ? targets.length <= 1 : true)}
              className="mx-auto w-full max-w-[34rem]"
            />
          </div>
          <div className="space-y-2">
            <StatTile
              label="Shown"
              value={shown.length}
              sub={`${shown.filter(isHit).length} hits`}
            />
            {colorBy === 'hit' ? (
              <p className="brut-sm bg-card px-3 py-2 font-mono text-xs font-bold">
                <span className="text-[#2DD4BF]">●</span> hit ·{' '}
                <span className="text-[#F87171]">●</span> miss · ◇ average
                landing
              </p>
            ) : (
              <p className="brut-sm bg-card px-3 py-2 font-mono text-xs font-bold">
                <span className="text-[#F59E0B]">●</span> dart 1 ·{' '}
                <span className="text-[#2DD4BF]">●</span> dart 2 ·{' '}
                <span className="text-[#F472B6]">●</span> dart 3
              </p>
            )}
            {ellipse ? (
              <p className="brut-sm bg-card px-3 py-2 text-sm font-bold">
                Your darts spread {ellipse.sigmaXmm.toFixed(0)} mm sideways and{' '}
                {ellipse.sigmaYmm.toFixed(0)} mm up-down (1σ).{' '}
                {Math.abs(ellipse.sigmaXmm - ellipse.sigmaYmm) <
                Math.max(ellipse.sigmaXmm, ellipse.sigmaYmm) * 0.15
                  ? 'That is round — no direction is clearly weaker.'
                  : ellipse.sigmaXmm > ellipse.sigmaYmm
                    ? 'You are less accurate sideways than vertically.'
                    : 'You are less accurate vertically than sideways.'}
              </p>
            ) : (
              <p className="font-mono text-xs font-bold text-muted-foreground">
                The spread ellipse needs at least 3 darts.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Diagramok */}
      <section>
        <SectionTitle hint="Round by round">Trends</SectionTitle>
        <div className="grid gap-3 md:grid-cols-2">
          <LineChart
            title="Hits per round"
            series={[
              { name: 'hits', values: report.rounds.map((r) => r.hits) },
            ]}
            max={3}
            trend
          />
          <LineChart
            title="Avg distance from aim per round (mm)"
            series={[
              { name: 'avg mm', values: report.rounds.map((r) => r.avgDistMm) },
            ]}
            unit=""
            trend
          />
          <LineChart
            title="Cumulative hit rate"
            series={[
              {
                name: 'hit rate',
                values: report.rounds.map((r) => r.cumHitRate),
              },
            ]}
            pct
            max={1}
          />
          <LineChart
            title="Running spread σ (mm)"
            series={[
              { name: 'σ', values: report.rounds.map((r) => r.sigmaMm) },
              {
                name: 'avg distance',
                values: report.rounds.map((r) => r.cumAvgDistMm),
                dashed: true,
              },
            ]}
          />
          <LineChart
            title="Round total score"
            series={[
              { name: 'score', values: report.rounds.map((r) => r.total) },
            ]}
            trend
          />
          {radial ? (
            <HistogramChart
              title="How far from the aim (mm)"
              bins={radial.hist.bins}
              medianMm={radial.medianMm}
              p90Mm={radial.p90Mm}
            />
          ) : null}
        </div>
      </section>

      <section>
        <SectionTitle hint="Compare the three darts of a round">
          Breakdown
        </SectionTitle>
        <div className="grid gap-3 md:grid-cols-2">
          <BarChart
            title="Hit rate by dart in the round"
            bars={report.byDart.map((b) => ({
              label: `Dart ${b.index + 1}`,
              value: b.hitRate,
              sub: `${b.n}`,
            }))}
            pct
            hint="Do you warm up inside the round, or tire?"
          />
          <BarChart
            title="Avg distance by dart in the round (mm)"
            bars={report.byDart.map((b) => ({
              label: `Dart ${b.index + 1}`,
              value: b.avgDistMm,
            }))}
          />
          <BarChart
            title="Where the darts landed"
            bars={report.landings.slice(0, 8).map((l) => ({
              label: l.label,
              value: l.share,
              color: l.hit ? '#2DD4BF' : '#F59E0B',
            }))}
            pct
          />
          {report.halves ? (
            <BarChart
              title="First half vs second half — hit rate"
              bars={[
                {
                  label: `1st (${report.halves.first.darts})`,
                  value: report.halves.first.hitRate,
                },
                {
                  label: `2nd (${report.halves.second.darts})`,
                  value: report.halves.second.hitRate,
                },
              ]}
              pct
              hint={`Avg distance ${report.halves.first.avgDistMm.toFixed(1)} → ${report.halves.second.avgDistMm.toFixed(1)} mm`}
            />
          ) : null}
        </div>
      </section>

      {report.perTarget.length > 0 ? (
        <section>
          <SectionTitle>By target</SectionTitle>
          <div className="brut overflow-x-auto bg-card">
            <table className="w-full min-w-[34rem] text-sm">
              <thead>
                <tr className={cn(labelCls, 'border-b-2 border-ink text-left')}>
                  <th className="px-3 py-2">Target</th>
                  <th className="px-3 py-2">Darts</th>
                  <th className="px-3 py-2">Hit rate</th>
                  <th className="px-3 py-2">Avg score</th>
                  <th className="px-3 py-2">Avg miss</th>
                  <th className="px-3 py-2">σ</th>
                </tr>
              </thead>
              <tbody className="font-bold tabular-nums">
                {report.perTarget.map((r) => (
                  <tr key={r.label} className="border-b border-ink/25">
                    <td className="px-3 py-1.5 font-black">{r.label}</td>
                    <td className="px-3 py-1.5">{r.darts}</td>
                    <td className="px-3 py-1.5">{fmtPct(r.hitRate)}</td>
                    <td className="px-3 py-1.5">{fmtNum(r.avgScore)}</td>
                    <td className="px-3 py-1.5">{fmtMm(r.avgDistMm)}</td>
                    <td className="px-3 py-1.5">{fmtMm(r.sigmaMm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {report.expected ? (
        <section>
          <SectionTitle
            hint={`Simulated with σ = ${report.expected.sigmaMm.toFixed(1)} mm, no bias`}
          >
            What your accuracy is worth
          </SectionTitle>
          <div className="brut overflow-x-auto bg-card">
            <table className="w-full min-w-[22rem] text-sm">
              <thead>
                <tr className={cn(labelCls, 'border-b-2 border-ink text-left')}>
                  <th className="px-3 py-2">Aiming at</th>
                  <th className="px-3 py-2">Expected score / dart</th>
                  <th className="px-3 py-2">Chance to hit it</th>
                </tr>
              </thead>
              <tbody className="font-bold tabular-nums">
                {report.expected.rows.map((r) => (
                  <tr
                    key={r.label}
                    className={cn(
                      'border-b border-ink/25',
                      r.label === report.expected?.best && 'bg-orange/30',
                    )}
                  >
                    <td className="px-3 py-1.5 font-black">
                      {r.label}
                      {r.label === report.expected?.best ? ' ★' : ''}
                    </td>
                    <td className="px-3 py-1.5">{r.avgScore.toFixed(1)}</td>
                    <td className="px-3 py-1.5">{fmtPct(r.hitProb, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-1 font-mono text-[10px] font-bold text-muted-foreground">
            ★ = the best of these for a thrower with your spread. A reference,
            not a prediction: a real board also has your bias.
          </p>
        </section>
      ) : null}
    </div>
  )
}
