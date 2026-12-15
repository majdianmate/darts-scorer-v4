import { useId } from 'react'
import type { BetModel } from '../lib/bet-model'

const W = 560
const pct = (x: number) => `${Math.round(x * 100)}%`
const TEAL = '#2DD4BF'
const AMBER = '#F59E0B'

interface Props {
  model: BetModel
  className?: string
  /** Kicsi változat (történet): csak a görbe és az átlag, tengelyek nélkül. */
  compact?: boolean
  /** A szaggatott "átlagos játékos" görbe mutatása (alapból igen, ha van). */
  showRef?: boolean
}

/**
 * Az állítás esélyének görbéje a fogadás rögzített modelljéből: sötét keret, 25/50/75% rácsvonalak, a 90%-os tartomány
 * kiemelve, az átlag függőleges vonallal és címkével, szaggatottan az átlagos játékos görbéje.
 */
export function ModelChart({ model, className, compact = false, showRef = true }: Props) {
  const id = useId()
  const ref = showRef ? model.ref : undefined
  const top = Math.max(1e-6, ...model.curve, ...(ref ?? []))
  const h = compact ? 60 : 210
  const pad = compact ? { l: 3, r: 3, t: 6, b: 4 } : { l: 0, r: 0, t: 30, b: 0 }
  const x = (t: number) => pad.l + t * (W - pad.l - pad.r)
  const y = (v: number) => h - pad.b - (v / top) * (h - pad.t - pad.b) * 0.96
  const path = (c: readonly number[]) => c.map((v, i) => `${i === 0 ? 'M' : 'L'}${x((i + 0.5) / c.length).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const area = (c: readonly number[]) => `${path(c)} L${x(1 - 0.5 / c.length).toFixed(1)},${h - pad.b} L${x(0.5 / c.length).toFixed(1)},${h - pad.b} Z`
  const mean = x(model.p)
  const bandX = x(model.low)
  const bandW = Math.max(1, x(model.high) - x(model.low))
  const tab = Math.min(W - 28, Math.max(28, mean))

  return (
    <svg viewBox={`0 0 ${W} ${h}`} role="img" aria-label={`Chance ${pct(model.p)}, 90% range ${pct(model.low)} to ${pct(model.high)}`} className={className}>
      <defs>
        <clipPath id={`${id}-band`}>
          <rect x={bandX} y={0} width={bandW} height={h} />
        </clipPath>
      </defs>
      {!compact && [0.25, 0.5, 0.75].map((t) => <line key={t} x1={x(t)} x2={x(t)} y1={0} y2={h} stroke="currentColor" strokeOpacity={0.12} />)}
      {!compact && <rect x={bandX} y={0} width={bandW} height={h} fill={AMBER} fillOpacity={0.2} />}
      <path d={area(model.curve)} fill={TEAL} fillOpacity={compact ? 0.35 : 0.22} />
      {!compact && <path d={area(model.curve)} fill={TEAL} fillOpacity={0.25} clipPath={`url(#${id}-band)`} />}
      {ref && <path d={path(ref)} fill="none" stroke="currentColor" strokeOpacity={0.7} strokeWidth={2} strokeDasharray="5 4" />}
      <path d={path(model.curve)} fill="none" stroke={TEAL} strokeWidth={compact ? 2 : 3.5} strokeLinejoin="round" />
      <line x1={0} x2={W} y1={h - 1} y2={h - 1} stroke={TEAL} strokeWidth={compact ? 1.5 : 2.5} />
      <line x1={mean} x2={mean} y1={compact ? 0 : 20} y2={h} stroke="currentColor" strokeWidth={compact ? 2 : 2.5} />
      {!compact && (
        <>
          <rect x={tab - 24} y={4} width={48} height={22} rx={3} fill={AMBER} stroke="#1F2937" strokeWidth={2} />
          <text x={tab} y={20} textAnchor="middle" className="font-mono text-[13px] font-black" fill="#1F2937">
            {pct(model.p)}
          </text>
        </>
      )}
    </svg>
  )
}

/** A tengelyfeliratok a grafikon alatt (HTML, hogy ne nyúljon a rajzzal). */
export function ChartAxis() {
  return (
    <div className="mt-2 flex justify-between font-mono text-xs font-black uppercase text-muted-foreground">
      {['0%', '25%', '50%', '75%', '100%'].map((t) => <span key={t}>{t}</span>)}
    </div>
  )
}
