import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { aimLabel } from '#/features/match/lib/board'
import type { AimTarget } from '#/features/match/lib/board'
import { cn } from '#/lib/utils'
import { SESSION_SIGMA_MIN, sameTarget, trainingStats } from '../lib/training'
import type { TrainingDart } from '../lib/training'
import { ScatterBoard } from './scatter-board'
import { labelCls } from './stat-tile'
import { StatsGrid } from './stats-grid'

const chip = (on: boolean) =>
  cn(
    labelCls,
    'brut-flat press h-8 px-2',
    on ? 'bg-turquoise text-on-accent' : 'bg-card',
  )

/** A "This session" / "Summary" doboz: hat szám + kis szórás-tábla + szűrők. Mindkét oldalon ugyanez (Lovable-egyező). */
export function SummaryPanel({
  title,
  darts,
  targets,
  children,
}: {
  title: string
  darts: readonly TrainingDart[]
  targets: readonly AimTarget[]
  children?: ReactNode
}) {
  const multi = targets.length > 0
  const [only, setOnly] = useState<AimTarget | null>(null)
  const [all, setAll] = useState(false)
  const current = only ?? targets.at(-1) ?? null
  const shown = useMemo(
    () =>
      !multi || all || !current
        ? darts
        : darts.filter((d) => d.target && sameTarget(d.target, current)),
    [darts, multi, all, current],
  )
  const stats = useMemo(() => trainingStats(darts), [darts])
  return (
    <section
      className="brut-sm space-y-2 bg-secondary p-2.5"
      aria-label={title}
    >
      <h2 className={labelCls}>{title}</h2>
      <StatsGrid stats={stats} />
      <div className="grid gap-2 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:items-start">
        <ScatterBoard
          darts={shown}
          targets={
            multi && !all && current ? [current] : multi && all ? targets : []
          }
          showEllipse={shown.length >= SESSION_SIGMA_MIN}
          className="brut-flat mx-auto block aspect-square w-full max-w-[16rem] bg-card"
        />
        <div className="min-w-0 space-y-2">
          <p className={labelCls}>Scatter · {shown.length} landings</p>
          {darts.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Every dart you submit shows up here.
            </p>
          ) : null}
          {multi ? (
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Scatter filter"
            >
              <button
                type="button"
                aria-pressed={!all}
                onClick={() => setAll(false)}
                className={chip(!all)}
              >
                Only {current ? aimLabel(current) : 'this target'}
              </button>
              <button
                type="button"
                aria-pressed={all}
                onClick={() => setAll(true)}
                className={chip(all)}
              >
                Show all targets
              </button>
            </div>
          ) : null}
          {multi && !all && targets.length > 1 ? (
            <div className="flex flex-wrap gap-1.5">
              {targets.map((t) => (
                <button
                  key={aimLabel(t)}
                  type="button"
                  onClick={() => setOnly(t)}
                  className={chip(!!current && sameTarget(current, t))}
                >
                  {aimLabel(t)}
                </button>
              ))}
            </div>
          ) : null}
          <p className="text-xs text-muted-foreground">
            {multi ? 'Cross = target centre.' : 'Cross = your aim.'} Dashed
            circle = σ around your average landing, from {SESSION_SIGMA_MIN}{' '}
            darts.
          </p>
          {children}
        </div>
      </div>
    </section>
  )
}
