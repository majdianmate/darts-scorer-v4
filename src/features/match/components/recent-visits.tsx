import type { TurnRow } from '../lib/history'

/**
 * A csapat utolsó 10 köre oszlopdiagramon (sötét felületen): az aktuális leg csapatszínű, a korábbiak halványak,
 * a nullás csíkozott, a 100+ körök tetején arany jelölő van.
 */
export function RecentVisits({ rows, currentLegId }: { rows: TurnRow[]; currentLegId: string | null }) {
  const last = rows.slice(-10)
  return (
    <div className="border-2 border-white/15 p-4">
      <p className="font-mono text-[11px] font-black uppercase tracking-[0.18em] text-white/55">Recent visits</p>
      {last.length === 0 ? (
        <p className="py-12 text-center font-mono text-xs font-black uppercase tracking-wider text-white/45">No visits yet</p>
      ) : (
        <div className="mt-4 flex h-44 items-end gap-2">
          {last.map((r) => {
            const h = r.score === 0 ? 4 : Math.max(6, Math.min(100, (r.score / 180) * 100)) * 0.82
            const now = r.legId === currentLegId
            return (
              <div key={r.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                <span className="tp-display text-sm tabular-nums" style={{ color: r.score >= 100 ? 'var(--warning, #F59E0B)' : undefined }}>{r.score}</span>
                <div
                  className={r.score === 0 ? 'mt-hatch w-full border-2 border-white/40 text-white' : 'w-full border-2'}
                  style={{
                    height: `${h}%`,
                    background: r.score === 0 ? undefined : now ? 'var(--tp-accent)' : 'rgba(255,255,255,0.16)',
                    borderColor: r.score === 0 ? undefined : now ? 'var(--tp-accent)' : 'rgba(255,255,255,0.3)',
                  }}
                />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
