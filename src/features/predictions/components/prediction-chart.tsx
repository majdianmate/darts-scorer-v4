import { useState } from 'react'
import { GRID_N, GRID_X  } from '../lib/curve'
import type {Curve} from '../lib/curve';

export interface ChartCurve {
  id: string
  label: string
  color: string
  curve: Curve
  /** user: a játékos saját nyerési görbéje; model: egy modell; blend: a kiszámolt végső görbe. */
  kind: 'user' | 'model' | 'blend'
}

const W = 720
const H = 320
const M = { left: 40, right: 14, top: 14, bottom: 30 }
const PW = W - M.left - M.right
const PH = H - M.top - M.bottom
const TICKS = [0, 0.25, 0.5, 0.75, 1]


/** Egy görbe útvonala; a `base` az x tengely magassága. */
function path(curve: Curve, ymax: number, close: boolean, xMax: number): string {
  const px = (x: number) => M.left + (x / xMax) * PW
  const y = (d: number) => M.top + PH - (d / ymax) * PH
  const visible = visibleCount(xMax)
  const pts = GRID_X.slice(0, visible).map((x, i) => `${px(x).toFixed(1)} ${y(curve[i] ?? 0).toFixed(1)}`)
  const line = `M ${pts.join(' L ')}`
  return close ? `${line} L ${px(GRID_X[visible - 1] ?? 1).toFixed(1)} ${M.top + PH} L ${px(GRID_X[0] ?? 0).toFixed(1)} ${M.top + PH} Z` : line
}

/** Hány rácspont esik a látható tartományba (0 és xMax között). */
const visibleCount = (xMax: number) => Math.max(2, Math.min(GRID_N, Math.ceil(xMax * GRID_N)))

/**
 * A görbék egy grafikonon: x = valószínűség (0–100%), y = sűrűség (mennyire valószínű az adott érték; a görbe alatti terület mindig 1).
 * A kurzorral végigmozogva az alatta lévő sáv értékei látszanak (az ellenőrzéshez).
 */
export function PredictionChart({ curves, xLabel, xMax = 1 }: { curves: ChartCurve[]; xLabel: string; xMax?: number }) {
  const px = (x: number) => M.left + (x / xMax) * PW
  const visible = visibleCount(xMax)
  const [hover, setHover] = useState<number | null>(null)
  const ymax = Math.max(1, ...curves.flatMap((c) => c.curve.slice(0, visible))) * 1.08

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * W
    const p = ((x - M.left) / PW) * xMax
    const index = Math.floor(p * GRID_N)
    setHover(p < 0 || index >= visible ? null : index)
  }

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-none select-none" role="img" aria-label="Probability curves" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        {TICKS.map((t) => (
          <g key={t}>
            <line x1={px(t * xMax)} x2={px(t * xMax)} y1={M.top} y2={M.top + PH} className="stroke-border" strokeDasharray={t === 0.5 ? '0' : '3 4'} />
            <text x={px(t * xMax)} y={H - 10} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">{Number((t * xMax * 100).toFixed(1))}%</text>
          </g>
        ))}
        <line x1={M.left} x2={W - M.right} y1={M.top + PH} y2={M.top + PH} className="stroke-foreground" strokeWidth={2} />
        {[...curves]
          .sort((a, b) => Number(a.kind === 'blend') - Number(b.kind === 'blend'))
          .map((c) => (
            <g key={c.id}>
              {c.kind !== 'model' && <path d={path(c.curve, ymax, true, xMax)} fill={c.color} opacity={c.kind === 'blend' ? 0.18 : 0.12} />}
              <path
                d={path(c.curve, ymax, false, xMax)}
                fill="none"
                stroke={c.color}
                strokeWidth={c.kind === 'blend' ? 4.5 : c.kind === 'user' ? 2.5 : 1.8}
                strokeDasharray={c.kind === 'model' ? '6 4' : undefined}
                strokeLinejoin="round"
              />
            </g>
          ))}
        {hover !== null && <line x1={px(GRID_X[hover] ?? 0)} x2={px(GRID_X[hover] ?? 0)} y1={M.top} y2={M.top + PH} className="stroke-foreground" strokeWidth={1.5} />}
        <text x={W - M.right} y={M.top + 10} textAnchor="end" className="fill-muted-foreground font-mono text-[11px]">{xLabel}</text>
      </svg>

      <div className="flex min-h-9 flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs">
        {hover === null ? (
          <span className="text-muted-foreground">Move over the chart to read the values.</span>
        ) : (
          <>
            <span className="font-bold">at {((GRID_X[hover] ?? 0) * 100).toFixed(1)}%</span>
            {curves.map((c) => (
              <span key={c.id} className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-full border border-foreground" style={{ background: c.color }} />
                {c.label}: {(c.curve[hover] ?? 0).toFixed(2)}
              </span>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
