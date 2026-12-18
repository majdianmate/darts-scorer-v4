import { useMemo } from 'react'
import {
  BoardFace,
  TargetHighlight,
  DART_COLORS,
} from '#/features/match/components/dartboard'
import { targetPoint } from '#/features/match/lib/board'
import type { AimTarget } from '#/features/match/lib/board'
import { errorEllipse } from '../lib/analysis'
import { BOARD_RADIUS_MM, isHit, trainingStats } from '../lib/training'
import type { TrainingDart } from '../lib/training'

const U = 100

export type ScatterColor = 'hit' | 'dart'

interface Props {
  darts: readonly TrainingDart[]
  /** Kiemelt cél(ok). */
  targets?: readonly AimTarget[]
  colorBy?: ScatterColor
  /** Szórás-ellipszisek (1σ és 2σ) és az átlagos becsapódás. */
  showEllipse?: boolean
  /** Ráközelít a (legelső) célra: a pontok szétszóródása így jól látszik. */
  zoom?: boolean
  className?: string
}

/** A becsapódási pontok a táblán: találat/mellé vagy 1./2./3. nyíl szerint színezve, célkereszt, eltolódás-nyíl, szórás-ellipszis. */
export function ScatterBoard({
  darts,
  targets = [],
  colorBy = 'hit',
  showEllipse = true,
  zoom = false,
  className,
}: Props) {
  const aimPoints = useMemo(() => {
    const seen = new Map<string, { x: number; y: number }>()
    for (const d of darts)
      seen.set(`${d.aim.x.toFixed(3)},${d.aim.y.toFixed(3)}`, {
        x: d.aim.x,
        y: d.aim.y,
      })
    return [...seen.values()]
  }, [darts])
  const single = aimPoints.length === 1 ? aimPoints[0] : undefined
  const target = targets.at(0)
  const centre =
    zoom && single
      ? single
      : zoom && target
        ? targetPoint(target)
        : { x: 0, y: 0 }

  // Zoom: a nyilak 90%-a beleférjen (de legalább 0,18 tábla-sugár széles legyen a kép)
  const half = useMemo(() => {
    if (!zoom || darts.length === 0) return 1.25
    const dists = darts
      .map((d) => Math.hypot(d.landing.x - centre.x, d.landing.y - centre.y))
      .sort((a, b) => a - b)
    const p90 =
      dists[Math.min(dists.length - 1, Math.floor(dists.length * 0.9))] ?? 0.2
    return Math.min(0.9, Math.max(0.18, p90 * 1.5))
  }, [zoom, darts, centre.x, centre.y])

  const scale = half / 1.25 // a jelölők mérete a nézethez igazodik
  const ellipse = useMemo(
    () => (showEllipse ? errorEllipse(darts) : null),
    [showEllipse, darts],
  )
  const stats = useMemo(() => trainingStats(darts, 2), [darts])
  const vb = `${(centre.x - half) * U} ${(centre.y - half) * U} ${2 * half * U} ${2 * half * U}`

  return (
    <svg
      viewBox={vb}
      className={className}
      role="img"
      aria-label={`Scatter of ${darts.length} landings`}
    >
      <rect
        x={(centre.x - half) * U}
        y={(centre.y - half) * U}
        width={2 * half * U}
        height={2 * half * U}
        fill="var(--muted)"
      />
      <BoardFace opacity={zoom ? 0.55 : 0.5} />
      {targets.map((t, i) => (
        <TargetHighlight key={i} target={t} scale={scale} />
      ))}

      {zoom ? (
        // Hossz-skála: 10 mm-es vonalzó a kép alján
        <g
          transform={`translate(${(centre.x - half) * U + 6 * scale * 4} ${(centre.y + half) * U - 8 * scale * 4})`}
        >
          <line
            x1={0}
            y1={0}
            x2={(10 / BOARD_RADIUS_MM) * U}
            y2={0}
            stroke="var(--foreground)"
            strokeWidth={2 * scale}
          />
          <text
            x={0}
            y={-4 * scale}
            fontSize={7 * scale}
            fontWeight={800}
            fill="var(--foreground)"
            className="font-mono"
          >
            10 mm
          </text>
        </g>
      ) : null}

      {showEllipse && ellipse ? (
        <g
          transform={`translate(${ellipse.cx * U} ${ellipse.cy * U}) rotate(${ellipse.angleDeg})`}
          pointerEvents="none"
        >
          <ellipse
            rx={ellipse.rx * 2 * U}
            ry={ellipse.ry * 2 * U}
            fill="none"
            stroke="#2DD4BF"
            strokeOpacity={0.6}
            strokeWidth={1.4 * scale}
            strokeDasharray={`${5 * scale} ${4 * scale}`}
          />
          <ellipse
            rx={ellipse.rx * U}
            ry={ellipse.ry * U}
            fill="#2DD4BF"
            fillOpacity={0.12}
            stroke="#2DD4BF"
            strokeWidth={2 * scale}
            strokeDasharray={`${5 * scale} ${4 * scale}`}
          />
        </g>
      ) : null}

      {/* Eltolódás: a célból az átlagos becsapódás felé */}
      {single && stats.mean ? (
        <line
          x1={single.x * U}
          y1={single.y * U}
          x2={(single.x + stats.mean.x) * U}
          y2={(single.y + stats.mean.y) * U}
          stroke="#2DD4BF"
          strokeWidth={2.4 * scale}
          pointerEvents="none"
        />
      ) : null}

      {/* Célkeresztek */}
      {aimPoints.map((a, i) => {
        const s = 6 * scale
        return (
          <g
            key={i}
            transform={`translate(${a.x * U} ${a.y * U})`}
            pointerEvents="none"
          >
            <path
              d={`M${-s * 1.6},0 H${s * 1.6} M0,${-s * 1.6} V${s * 1.6}`}
              stroke="var(--ink)"
              strokeWidth={3 * scale}
            />
            <path
              d={`M${-s * 1.6},0 H${s * 1.6} M0,${-s * 1.6} V${s * 1.6}`}
              stroke="white"
              strokeWidth={1.2 * scale}
            />
          </g>
        )
      })}

      {/* Becsapódások */}
      {darts.map((d, i) => {
        const fill =
          colorBy === 'dart'
            ? (DART_COLORS[d.dartIndex] ?? '#fff')
            : isHit(d)
              ? '#2DD4BF'
              : '#F87171'
        return (
          <g
            key={i}
            transform={`translate(${d.landing.x * U} ${d.landing.y * U})`}
            pointerEvents="none"
          >
            <circle r={5.2 * scale} fill="var(--ink)" />
            <circle
              r={4 * scale}
              fill={fill}
              stroke="white"
              strokeWidth={0.9 * scale}
            />
          </g>
        )
      })}

      {/* Átlagos becsapódás */}
      {ellipse ? (
        <g
          transform={`translate(${ellipse.cx * U} ${ellipse.cy * U})`}
          pointerEvents="none"
        >
          <path
            d={`M0,${-7 * scale} L${7 * scale},0 L0,${7 * scale} L${-7 * scale},0 Z`}
            fill="white"
            stroke="var(--ink)"
            strokeWidth={1.6 * scale}
          />
        </g>
      ) : null}
    </svg>
  )
}
