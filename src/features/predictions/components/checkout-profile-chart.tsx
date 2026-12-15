import { useState } from 'react'
import type { ProfilePoint } from '../lib/checkout/profile'

export interface ProfileSeries {
  id: string
  name: string
  color: string
  points: ProfilePoint[]
}

interface Props {
  series: ProfileSeries[]
  minX: number
  maxX: number
  /** A kiválasztott maradék (függőleges jelölés). */
  selected: number | null
  onSelect: (x: number) => void
  /** Ennek a játékosnak a 90%-os sávja is látszik (null = egyiké sem). */
  bandId: string | null
  /** Mindenki összevont átlaga maradékonként (szaggatott vonal a háttérben); null = rejtve. */
  population?: { x: number; mean: number; attempts: number }[] | null
}

const W = 900
const H = 340
const M = { left: 48, right: 14, top: 14, bottom: 34 }
const PW = W - M.left - M.right
const PH = H - M.top - M.bottom

/**
 * A kiszálló profil: vízszintesen a maradék (2–170), függőlegesen annak az esélye, hogy a játékos egy körben kiszáll.
 * Minden pont egy maradék, ahonnan a játékos már indult köre: a becsült esély (a méret a körök számát mutatja), a sáv a 90%-os tartomány; a vékony vonal csak a pontokat köti össze.
 * Kattintással a maradékot ki lehet választani a részletes nézethez.
 */
export function CheckoutProfileChart({ series, minX, maxX, selected, onSelect, bandId, population = null }: Props) {
  const [hover, setHover] = useState<number | null>(null)
  const all = series.flatMap((s) => s.points)
  const top = Math.max(0.1, ...(population ?? []).map((p) => p.mean), ...all.map((p) => Math.max(p.mean ?? 0, bandId ? (series.find((s) => s.id === bandId) && p.high) || 0 : 0, p.attempts ? p.hits / p.attempts : 0)))
  const ymax = Math.min(1, Math.ceil(top * 1.1 * 10) / 10)
  const px = (x: number) => M.left + ((x - minX) / (maxX - minX)) * PW
  const py = (v: number) => M.top + PH - (v / ymax) * PH
  const valid = [...new Set([...all.map((p) => p.x), ...(population ?? []).map((p) => p.x)])].sort((a, b) => a - b)

  const xTicks = [minX, ...Array.from({ length: Math.floor(maxX / 20) }, (_, i) => (i + 1) * 20).filter((x) => x > minX + 5 && x < maxX - 5), maxX]
  const yTicks = Array.from({ length: 5 }, (_, i) => (ymax * i) / 4)

  const nearest = (e: React.MouseEvent<SVGSVGElement>): number | null => {
    const box = e.currentTarget.getBoundingClientRect()
    const x = minX + ((((e.clientX - box.left) / box.width) * W - M.left) / PW) * (maxX - minX)
    if (x < minX - 2 || x > maxX + 2) return null
    return valid.reduce<number | null>((best, v) => (best === null || Math.abs(v - x) < Math.abs(best - x) ? v : best), null)
  }

  const readout = hover === null ? [] : series.map((s) => ({ s, p: s.points.find((p) => p.x === hover) }))

  return (
    <div className="space-y-2">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full cursor-crosshair touch-none select-none"
        role="img"
        aria-label="Checkout chance by remaining score"
        onPointerMove={(e) => setHover(nearest(e))}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => {
          const x = nearest(e)
          if (x !== null) onSelect(x)
        }}
      >
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={M.left} x2={W - M.right} y1={py(v)} y2={py(v)} className="stroke-border" strokeDasharray={v === 0 ? '0' : '3 4'} />
            <text x={M.left - 6} y={py(v) + 4} textAnchor="end" className="fill-muted-foreground font-mono text-[11px]">{Math.round(v * 100)}%</text>
          </g>
        ))}
        {xTicks.map((x) => (
          <text key={x} x={px(x)} y={H - 12} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">{x}</text>
        ))}
        <line x1={M.left} x2={W - M.right} y1={M.top + PH} y2={M.top + PH} className="stroke-foreground" strokeWidth={2} />

        {selected !== null && (
          <g>
            <line x1={px(selected)} x2={px(selected)} y1={M.top} y2={M.top + PH} className="stroke-warning" strokeWidth={2} strokeDasharray="5 4" />
            <text x={px(selected)} y={M.top + 11} textAnchor="middle" className="fill-warning font-mono text-[11px] font-bold">{selected}</text>
          </g>
        )}

        {population && population.length > 1 && (
          <path d={`M ${population.map((p) => `${px(p.x).toFixed(1)} ${py(p.mean).toFixed(1)}`).join(' L ')}`} fill="none" className="stroke-muted-foreground" strokeWidth={2} strokeDasharray="6 5" strokeLinejoin="round" opacity={0.8} />
        )}

        {series.map((s) => {
          const pts = s.points.filter((p) => p.mean !== null)
          return (
            <g key={s.id}>
              {bandId === s.id &&
                pts.map((p) => <line key={`bar-${p.x}`} x1={px(p.x)} x2={px(p.x)} y1={py(p.high ?? 0)} y2={py(p.low ?? 0)} stroke={s.color} strokeWidth={3} strokeLinecap="round" opacity={0.35} />)}
              {pts.length > 1 && <path d={`M ${pts.map((p) => `${px(p.x).toFixed(1)} ${py(p.mean ?? 0).toFixed(1)}`).join(' L ')}`} fill="none" stroke={s.color} strokeWidth={1.5} strokeLinejoin="round" opacity={0.55} />}
              {pts.map((p) => (
                <circle key={`dot-${p.x}`} cx={px(p.x)} cy={py(p.mean ?? 0)} r={Math.min(8, 3 + Math.sqrt(p.attempts))} fill={s.color} fillOpacity={p.attempts > 0 ? 0.8 : 0.12} stroke={s.color} strokeWidth={1} />
              ))}
            </g>
          )
        })}

        {hover !== null && <line x1={px(hover)} x2={px(hover)} y1={M.top} y2={M.top + PH} className="stroke-foreground" strokeWidth={1.5} />}
      </svg>

      <div className="flex min-h-9 flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs">
        {hover === null ? (
          <span className="text-muted-foreground">Move over the chart to read the values, click to open a score. Dots = estimated chance (bigger = more visits, hollow = no own visits yet), bars = 90% range, dashed = everyone's average.</span>
        ) : (
          <>
            <span className="font-bold">score {hover}</span>
            {population && <span className="text-muted-foreground">everyone: {((population.find((p) => p.x === hover)?.mean ?? 0) * 100).toFixed(1)}% ({population.find((p) => p.x === hover)?.attempts ?? 0} visits)</span>}
            {readout.map(({ s, p }) => (
              <span key={s.id} className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full border border-foreground" style={{ background: s.color }} />
                {s.name}: {p?.mean != null ? `${(p.mean * 100).toFixed(1)}%` : 'no data'}
                {p && p.attempts > 0 ? ` (own ${p.hits}/${p.attempts})` : ''}
              </span>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
