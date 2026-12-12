import { fmtDart, fmtTime, type TurnRow } from '../lib/history'
import type { DartEntry } from '../lib/visit-input'

const grid = { gridTemplateColumns: '3.75rem minmax(6rem,1fr) minmax(8rem,1.5fr) 5rem 6.5rem 4.75rem' }

const aimed = (darts: DartEntry[] | null) =>
  darts && darts.some((d) => d.aimValue !== null) ? darts.map((d) => (d.aimValue === null || d.aimMult === null ? '–' : fmtDart({ value: d.aimValue, mult: d.aimMult }))).join(' ') : null

/** A csapat körei (legújabb elöl): leg, kör, játékos, nyilak (célzással), pont, maradék előtte → utána, idő. */
export function TeamHistory({ rows, color }: { rows: TurnRow[]; color: string }) {
  const list = [...rows].reverse()

  return (
    <div className="bg-card p-4 text-foreground">
      {list.length === 0 ? (
        <p className="py-16 text-center font-mono text-xs font-black uppercase tracking-wider text-muted-foreground">No visits yet</p>
      ) : (
        <div className="max-h-[34rem] overflow-auto rounded-md border-[3px] border-black">
          <div className="min-w-[36rem]">
            <div className="sticky top-0 z-10 grid items-center gap-2 bg-black px-3 py-2 font-mono text-[10px] font-black uppercase tracking-wider text-white" style={grid}>
              <span>Leg · #</span>
              <span>Player</span>
              <span>Darts</span>
              <span className="text-right">Score</span>
              <span className="text-right">Left</span>
              <span className="text-right">Time</span>
            </div>
            {list.map((r) => {
              const aim = aimed(r.darts)
              return (
                <div key={r.id} className="grid items-center gap-2 border-t-2 border-black/20 px-3 py-2.5" style={grid}>
                  <span className="font-mono text-xs font-black tabular-nums">L{r.legNumber} · {r.visit}</span>
                  <span className="truncate text-sm font-black">{r.playerName}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-mono text-xs font-black">{r.darts ? r.darts.map(fmtDart).join(' ') : '—'}</span>
                    {aim && <span className="block truncate font-mono text-[10px] text-muted-foreground">aim {aim}</span>}
                    <span className="block font-mono text-[10px] text-muted-foreground">{r.dartsThrown} darts</span>
                  </span>
                  <span className="flex items-center justify-end gap-1.5">
                    {r.forced && <span className="border border-black bg-warning px-1 font-mono text-[9px] font-black text-[#1F2937]" title="Forced">F</span>}
                    {r.checkout && <span className="border border-black px-1 font-mono text-[9px] font-black text-[#1F2937]" style={{ background: color }} title="Checkout">OUT</span>}
                    <span className="text-lg font-black tabular-nums">{r.score}</span>
                  </span>
                  <span className="text-right font-mono text-xs font-black tabular-nums">{r.before} → {r.after}</span>
                  <span className="text-right font-mono text-xs tabular-nums text-muted-foreground">{fmtTime(r.at)}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}