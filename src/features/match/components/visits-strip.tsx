import type { CSSProperties } from 'react'

/** Az y tengely beosztása: 180 a legtöbb, amit egy kör érhet. */
const GRID = [60, 100, 140]
const MAX = 180
const SHOWN = 20

const y = (score: number) => 100 - (Math.min(score, MAX) / MAX) * 100

/**
 * A csapat dobott pontjai kis vonaldiagramon (az utolsó 20 kör): vastag, szögletes vonal, rombusz-jelölők és halvány
 * 60 / 100 / 140 vonalak. A 100+ körök és a legutóbbi kör tömör jelölővel látszik. A színek a panel `--tp-spark` és `--tp-bg` változójából jönnek (dobó panelen sötét, várakozón csapatszínű).
 */
export function VisitsStrip({ scores, className }: { scores: number[]; className?: string }) {
  const list = scores.slice(-SHOWN)
  const n = list.length
  const best = n ? Math.max(...list) : 0
  const x = (i: number) => (n < 2 ? 50 : (i / (n - 1)) * 100)
  const pts = list.map((s, i) => `${x(i).toFixed(2)},${y(s).toFixed(2)}`).join(' ')
  const last = list[n - 1]

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between font-mono text-[10px] font-black uppercase tracking-[0.18em] opacity-60">
        <span>Visits</span>
        {n > 0 && <span>Last {last} · Best {best}</span>}
      </div>
      <div className="relative h-16 @lg:h-20">
        {/* vízszintes segédvonalak (60 / 100 / 140) */}
        {GRID.map((g) => (
          <span key={g} className="absolute inset-x-0 border-t border-dashed border-current opacity-20" style={{ top: `${y(g)}%` }} />
        ))}
        {n === 0 ? (
          <p className="absolute inset-0 grid place-items-center font-mono text-[11px] font-black uppercase tracking-wider opacity-50">No visits yet</p>
        ) : (
          <>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
              {n > 1 && <polygon points={`0,100 ${pts} 100,100`} fill="var(--tp-spark)" fillOpacity="0.16" />}
              {n > 1 && (
                <polyline points={pts} fill="none" stroke="var(--tp-spark)" strokeWidth="3" strokeLinejoin="miter" strokeLinecap="square" vectorEffect="non-scaling-stroke" />
              )}
            </svg>
            {list.map((s, i) => {
              const isLast = i === n - 1
              const style: CSSProperties = { left: `${x(i)}%`, top: `${y(s)}%` }
              return (
                <span
                  key={i}
                  title={`${s}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rotate-45 border-2"
                  style={{
                    ...style,
                    width: isLast ? 12 : 8,
                    height: isLast ? 12 : 8,
                    background: isLast || s >= 100 ? 'var(--tp-spark)' : 'var(--tp-bg)',
                    borderColor: 'var(--tp-spark)',
                  }}
                />
              )
            })}
          </>
        )}
      </div>
    </div>
  )
}
