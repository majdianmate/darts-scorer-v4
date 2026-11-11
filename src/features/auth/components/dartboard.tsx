import { cn } from '#/lib/utils'

/** A tábla számsorrendje fentről, óramutató járásával megegyezően. */
const NUMBERS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]

const C = 200 // középpont (viewBox 400 x 400)
const rad = (deg: number) => ((deg - 90) * Math.PI) / 180

/** Gyűrűs cikkely útvonala (r1 belső, r2 külső sugár, szögek fokban, 0 = fent). */
function wedge(r1: number, r2: number, a0: number, a1: number) {
  const p = (r: number, a: number) => `${(C + r * Math.cos(rad(a))).toFixed(2)} ${(C + r * Math.sin(rad(a))).toFixed(2)}`
  return `M ${p(r2, a0)} A ${r2} ${r2} 0 0 1 ${p(r2, a1)} L ${p(r1, a1)} A ${r1} ${r1} 0 0 0 ${p(r1, a0)} Z`
}

// A tábla méretei (kicsit eltúlozva, hogy jól olvasható legyen)
const R = { frame: 196, number: 178, doubleOut: 160, doubleIn: 148, single: 98, tripleIn: 86, bullOut: 24, bull: 10 }

// A nyíl hegye a "triple 20"-ban áll meg
const TIP = { x: C, y: C - (R.tripleIn + R.single) / 2 }

interface DartboardProps {
  className?: string
  /** Megjelenjen-e a beleálló nyíl (animált) */
  withDart?: boolean
  /** 3 nyíl a táblában (statikus), a tábla lassan forog (auth oldalak) */
  poster?: boolean
}

/** Egy nyíl a (0,0) hegyponttal, a test jobbra-felfelé nyúlik. */
function PosterDart({ x, y, rot, flight }: { x: number; y: number; rot: number; flight: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d="M0 0 L-3 -14 L3 -14 Z" fill="var(--smoke)" />
      <rect x="-4.5" y="-52" width="9" height="38" rx="3" fill="var(--jet)" stroke="var(--smoke)" strokeWidth="1.5" />
      <rect x="-2" y="-62" width="4" height="10" fill="var(--smoke)" />
      <path d="M0 -60 L-17 -92 L0 -84 L17 -92 Z" fill={flight} stroke="var(--jet)" strokeWidth="2" />
    </g>
  )
}

/** Színes céltábla a paletta színeivel. Fix színek, mindkét témában ugyanúgy néz ki. */
export function Dartboard({ className, withDart = false, poster = false }: DartboardProps) {
  return (
    <svg viewBox="0 0 400 400" aria-hidden className={cn('overflow-visible', className)}>
      <g className={poster ? 'au-spin' : undefined}>
      <circle cx={C} cy={C} r={R.frame} fill="var(--jet)" />
      {NUMBERS.map((n, i) => {
        const a0 = i * 18 - 9
        const a1 = i * 18 + 9
        const dark = i % 2 === 0
        const single = dark ? 'var(--jet)' : 'var(--smoke)'
        const ring = dark ? 'var(--orange)' : 'var(--dark-cyan)'
        const mid = i * 18
        return (
          <g key={n}>
            <path d={wedge(R.doubleIn, R.doubleOut, a0, a1)} fill={ring} />
            <path d={wedge(R.single, R.doubleIn, a0, a1)} fill={single} />
            <path d={wedge(R.tripleIn, R.single, a0, a1)} fill={ring} />
            <path d={wedge(R.bullOut, R.tripleIn, a0, a1)} fill={single} />
            <text
              x={C + R.number * Math.cos(rad(mid))}
              y={C + R.number * Math.sin(rad(mid))}
              fill="var(--smoke)"
              fontSize="15"
              fontWeight="800"
              textAnchor="middle"
              dominantBaseline="central"
            >
              {n}
            </text>
          </g>
        )
      })}
      <circle cx={C} cy={C} r={R.bullOut} fill="var(--dark-cyan)" />
      <circle cx={C} cy={C} r={R.bull} fill="var(--orange)" />
      </g>

      {poster && (
        <>
          <PosterDart x={TIP.x} y={TIP.y} rot={45} flight="var(--orange)" />
          <PosterDart x={C + 12} y={C - 52} rot={38} flight="var(--smoke)" />
          <PosterDart x={C + 96} y={C - 22} rot={72} flight="var(--turquoise)" />
        </>
      )}

      {withDart && (
        <g transform={`translate(${TIP.x} ${TIP.y})`}>
          <g className="dart-fly">
            {/* a nyíl hegye a (0,0) pont, a test jobbra-felfelé nyúlik */}
            <g transform="rotate(45)">
              <path d="M0 0 L-3 -14 L3 -14 Z" fill="var(--smoke)" />
              <rect x="-4.5" y="-52" width="9" height="38" rx="3" fill="var(--jet)" stroke="var(--smoke)" strokeWidth="1.5" />
              <rect x="-2" y="-62" width="4" height="10" fill="var(--smoke)" />
              <path d="M0 -60 L-17 -92 L0 -84 L17 -92 Z" fill="var(--orange)" stroke="var(--jet)" strokeWidth="2" />
            </g>
          </g>
        </g>
      )}
    </svg>
  )
}
