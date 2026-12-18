import { aimLabel } from '#/features/match/lib/board'
import { cn } from '#/lib/utils'
import { isHit, roundsOf } from '../lib/training'
import type { TrainingDart } from '../lib/training'
import { SectionTitle, labelCls } from './stat-tile'

const landed = (d: TrainingDart) =>
  d.landing.ring === 'MISS'
    ? 'MISS'
    : d.landing.ring === 'SB'
      ? '25'
      : d.landing.ring === 'DB'
        ? 'Bull'
        : `${d.landing.ring}${d.landing.number}`

/** A körök táblázata: "D16 → D16" chipek (találat = türkiz), a kör összpontszáma. */
export function RoundsTable({ darts }: { darts: readonly TrainingDart[] }) {
  const rounds = roundsOf(darts)
  return (
    <section className="space-y-2" aria-labelledby="rounds-h">
      <SectionTitle>Rounds</SectionTitle>
      <div className="brut-sm overflow-x-auto bg-card">
        <table className="w-full min-w-[26rem] text-sm">
          <thead>
            <tr className={cn(labelCls, 'border-b-2 border-ink text-left')}>
              <th className="px-3 py-2">Round</th>
              <th className="px-3 py-2">Darts (aim → landing)</th>
              <th className="px-3 py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {rounds.map((r) => (
              <tr
                key={r.round}
                className="border-b border-ink/25 last:border-0"
              >
                <td className="num px-3 py-2 text-lg">{r.round}</td>
                <td className="px-3 py-2">
                  <span className="flex flex-wrap gap-1.5">
                    {r.darts.map((d) => (
                      <span
                        key={d.dartIndex}
                        className={cn(
                          'brut-flat px-1.5 py-0.5 font-mono text-xs font-bold',
                          isHit(d)
                            ? 'bg-turquoise text-on-accent'
                            : 'bg-secondary text-secondary-foreground',
                        )}
                      >
                        {aimLabel(d.aim)} → {landed(d)}
                      </span>
                    ))}
                  </span>
                </td>
                <td className="num px-3 py-2 text-right text-lg">{r.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
