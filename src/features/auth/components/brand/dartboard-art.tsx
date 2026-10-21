import { cn } from '#/lib/utils'

// A tábla számai felülről, óramutató járásával megegyezően
const NUMBERS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]
const CX = 200
const CY = 200

// Gyűrűk sugarai (a nézet 400×400, a tábla a 200-as sugarú körben van)
const R = { bull: 14, outerBull: 30, singleIn: 90, triple: 108, singleOut: 166, double: 186 }

/** Szög: fok, felülről óramutató szerint. */
const point = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  return { x: CX + r * Math.sin(a), y: CY - r * Math.cos(a) }
}

/** Gyűrűcikk (r0..r1 sugár, a0..a1 szög). */
function wedge(r0: number, r1: number, a0: number, a1: number) {
  const p1 = point(r1, a0)
  const p2 = point(r1, a1)
  const p3 = point(r0, a1)
  const p4 = point(r0, a0)
  return `M${p1.x} ${p1.y} A${r1} ${r1} 0 0 1 ${p2.x} ${p2.y} L${p3.x} ${p3.y} A${r0} ${r0} 0 0 0 ${p4.x} ${p4.y}Z`
}

interface DartboardArtProps {
  className?: string
  /** A nyíl, ami a tripla 20-ba áll (a belépő oldalakon ez az egyetlen mozgás). */
  withDart?: boolean
}

export function DartboardArt({ className, withDart = false }: DartboardArtProps) {
  return (
    <svg
      viewBox="0 0 400 400"
      aria-hidden="true"
      focusable="false"
      className={cn('overflow-visible', className)}
    >
      <circle cx={CX} cy={CY} r={200} className="fill-board-ink" />

      {NUMBERS.map((n, i) => {
        const a0 = i * 18 - 9
        const a1 = i * 18 + 9
        const dark = i % 2 === 0
        const single = dark ? 'fill-board-ink' : 'fill-board-cream'
        const ring = dark ? 'fill-board-red' : 'fill-board-green-2'
        const label = point(193, i * 18)
        return (
          <g key={n}>
            <path d={wedge(R.outerBull, R.singleIn, a0, a1)} className={single} />
            <path d={wedge(R.singleIn, R.triple, a0, a1)} className={ring} />
            <path d={wedge(R.triple, R.singleOut, a0, a1)} className={single} />
            <path d={wedge(R.singleOut, R.double, a0, a1)} className={ring} />
            <text
              x={label.x}
              y={label.y}
              transform={`rotate(${i * 18} ${label.x} ${label.y})`}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-board-cream font-display text-[13px] font-bold"
            >
              {n}
            </text>
          </g>
        )
      })}

      {/* drótok */}
      {[R.bull, R.outerBull, R.singleIn, R.triple, R.singleOut, R.double].map((r) => (
        <circle key={r} cx={CX} cy={CY} r={r} fill="none" className="stroke-board-cream/40" strokeWidth={0.8} />
      ))}
      {NUMBERS.map((_, i) => {
        const a = point(R.outerBull, i * 18 + 9)
        const b = point(R.double, i * 18 + 9)
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-board-cream/40" strokeWidth={0.8} />
      })}

      <circle cx={CX} cy={CY} r={R.outerBull} className="fill-board-green-2" />
      <circle cx={CX} cy={CY} r={R.bull} className="fill-board-red" />
      <circle cx={CX} cy={CY} r={R.outerBull} fill="none" className="stroke-board-cream/40" strokeWidth={0.8} />

      {withDart && (
        <g className="dart-land">
          {/* A hegy a tripla 20-nál van: (200, 101) */}
          <g transform="translate(200 101) rotate(-45)">
            <line x1="0" y1="0" x2="26" y2="0" strokeWidth="2.4" strokeLinecap="round" className="stroke-board-cream" />
            <rect x="26" y="-4.5" width="52" height="9" rx="4.5" className="fill-board-brass" />
            <path d="M38 -4.5v9M46 -4.5v9M54 -4.5v9M62 -4.5v9" strokeWidth="1" className="stroke-board-ink/40" />
            <rect x="78" y="-2" width="28" height="4" rx="2" className="fill-board-cream/80" />
            <path d="M104 0 L150 -22 Q158 0 150 22 Z" className="fill-board-red" />
            <path d="M104 0 L152 0" strokeWidth="1" className="stroke-board-cream/50" />
          </g>
        </g>
      )}
    </svg>
  )
}
