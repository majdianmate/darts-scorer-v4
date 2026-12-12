import { fmtDart, fmtTime, type TurnRow } from '../lib/history'
import type { DartEntry } from '../lib/visit-input'

const grid = { gridTemplateColumns: '3.75rem minmax(6rem,1fr) minmax(8rem,1.5fr) 5rem 6.5rem 4.75rem' }

const aimed = (darts: DartEntry[] | null) =>
  darts && darts.some((d) => d.aimValue !== null) ? darts.map((d) => (d.aimValue === null || d.aimMult === null ? '–' : fmtDart({ value: d.aimValue, mult: d.aimMult }))).join(' ') : null

/**
 * A csapat körei (legújabb elöl) a panel sötét felületén: leg, kör, játékos, nyilak (célzással), pont, maradék előtte → utána, idő.
 * A kiszálló kör "OUT" jelölése a csapatszínt (`--tp-accent`) használja.
 */
export function TeamHistory({ rows }: { rows: TurnRow[] }) {
  const list = [...rows].reverse()

  return (
    <div className="p-4">
      {list.length === 0 ? (
        <p className="py-16 text-center font-mono text-xs font-black uppercase tracking-[0.18em] text-white/45">No visits yet</p>
      ) : (
        <div className="overflow-auto border-2 border-white/15">
          <div className="min-w-[36rem]">
            <div className="sticky top-0 z-10 grid items-center gap-2 bg-[#121823] px-3.5 py-2.5 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-white/55" style={grid}>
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
                <div key={r.id} className="grid items-center gap-2 border-t-2 border-white/10 px-3.5 py-2.5" style={grid}>
                  <span className="font-mono text-xs font-black tabular-nums text-white/70">L{r.legNumber} · {r.visit}</span>
                  <span className="truncate text-sm font-black">{r.playerName}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-mono text-xs font-black">{r.darts ? r.darts.map(fmtDart).join(' ') : '—'}</span>
                    {aim && <span className="block truncate font-mono text-[10px] text-white/50">aim {aim}</span>}
                    <span className="block font-mono text-[10px] text-white/50">{r.dartsThrown} darts</span>
                  </span>
                  <span className="flex items-center justify-end gap-1.5">
                    {r.forced && <span className="border border-black bg-warning px-1 font-mono text-[9px] font-black text-[#1F2937]" title="Forced">F</span>}
                    {r.checkout && <span className="px-1 font-mono text-[9px] font-black text-[#06080C]" style={{ background: 'var(--tp-accent)' }} title="Checkout">OUT</span>}
                    <span className="tp-display text-lg tabular-nums">{r.score}</span>
                  </span>
                  <span className="text-right font-mono text-xs font-black tabular-nums">{r.before} → {r.after}</span>
                  <span className="text-right font-mono text-xs tabular-nums text-white/50">{fmtTime(r.at)}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
