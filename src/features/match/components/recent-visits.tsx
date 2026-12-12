import type { TurnRow } from '../lib/history'

/** A csapat utolsó 10 köre oszlopdiagramon: az aktuális leg csapatszínű, a korábbiak szürkék, a nullás csíkozott. */
export function RecentVisits({ rows, color, currentLegId }: { rows: TurnRow[]; color: string; currentLegId: string | null }) {
  const last = rows.slice(-10)
  return (
    <div className="rounded-md border-[3px] border-black bg-card p-4 text-foreground">
      <p className="text-sm font-black uppercase">Recent visits</p>
      {last.length === 0 ? (
        <p className="py-12 text-center font-mono text-xs font-black uppercase tracking-wider text-muted-foreground">No visits yet</p>
      ) : (
        <div className="mt-4 flex h-44 items-end gap-2">
          {last.map((r) => {
            const h = r.score === 0 ? 4 : Math.max(6, Math.min(100, (r.score / 180) * 100)) * 0.82
            return (
              <div key={r.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="font-mono text-xs font-black tabular-nums">{r.score}</span>
                <div
                  className={r.score === 0 ? 'mt-hatch w-full border-[3px] border-black' : 'w-full border-[3px] border-black'}
                  style={{ height: `${h}%`, background: r.score === 0 ? undefined : r.legId === currentLegId ? color : 'color-mix(in srgb, currentColor 28%, transparent)' }}
                />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}