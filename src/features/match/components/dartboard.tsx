import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { ZoomIn, ZoomOut } from 'lucide-react'
import { cn } from '#/lib/utils'
import { hitAt, hitLabel, RINGS, SEGMENTS, WALL } from '../lib/board'
import type { AimTarget, BoardAim, BoardDart } from '../lib/board'

/** A három nyíl színe (a jelölőkön és a nyíl-mezőkön). */
export const DART_COLORS = ['#F59E0B', '#2DD4BF', '#F472B6'] as const

const COLORS = {
  dark: '#1E2430',
  light: '#EADFC2',
  red: '#D8434F',
  green: '#1FA774',
  wire: '#9AA3B2',
  wall: 'var(--muted)',
  ink: 'var(--mt-ink)',
  numbers: '#EADFC2',
}

const U = 100 // SVG-egység egy tábla-sugárra
const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  return `${(r * U * Math.sin(a)).toFixed(2)},${(-r * U * Math.cos(a)).toFixed(2)}`
}
const sector = (r0: number, r1: number, a0: number, a1: number) =>
  `M${pt(r0, a0)} L${pt(r1, a0)} A${r1 * U},${r1 * U} 0 0 1 ${pt(r1, a1)} L${pt(r0, a1)} A${r0 * U},${r0 * U} 0 0 0 ${pt(r0, a0)} Z`

const BANDS = [
  { r0: RINGS.outerBull, r1: RINGS.tripleIn, scoring: false },
  { r0: RINGS.tripleIn, r1: RINGS.tripleOut, scoring: true },
  { r0: RINGS.tripleOut, r1: RINGS.doubleIn, scoring: false },
  { r0: RINGS.doubleIn, r1: RINGS.doubleOut, scoring: true },
]
const WEDGES = SEGMENTS.flatMap((n, i) =>
  BANDS.map((b, j) => ({
    key: `${n}-${j}`,
    d: sector(b.r0, b.r1, i * 18 - 9, i * 18 + 9),
    fill: b.scoring
      ? i % 2 === 0
        ? COLORS.red
        : COLORS.green
      : i % 2 === 0
        ? COLORS.dark
        : COLORS.light,
  })),
)
const clamp = (v: number, lim: number) => Math.max(-lim, Math.min(lim, v))


/** A tábla rajza (szegmensek, gyűrűk, számok): a kattintható tábla és a kiértékelő ábrák közös alapja. */
export function BoardFace({ opacity = 1 }: { opacity?: number }) {
  return (
    <g opacity={opacity}>
            <circle
              r={128}
              fill={COLORS.dark}
              stroke={COLORS.ink}
              strokeWidth={2}
            />
            {SEGMENTS.map((n, i) => {
              const a = (i * 18 * Math.PI) / 180
              return (
                <text
                  key={n}
                  x={114 * Math.sin(a)}
                  y={-114 * Math.cos(a)}
                  fontSize={14}
                  fontWeight={800}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={COLORS.numbers}
                  className="tabular-nums"
                >
                  {n}
                </text>
              )
            })}
            {WEDGES.map((w) => (
              <path
                key={w.key}
                d={w.d}
                fill={w.fill}
                stroke={COLORS.wire}
                strokeWidth={0.5}
              />
            ))}
            <circle
              r={RINGS.outerBull * U}
              fill={COLORS.green}
              stroke={COLORS.wire}
              strokeWidth={0.5}
            />
            <circle
              r={RINGS.bull * U}
              fill={COLORS.red}
              stroke={COLORS.wire}
              strokeWidth={0.5}
            />
    </g>
  )
}

/** Egy cél körvonalai (SVG-útvonalak, a tábla 100-as egységében): a kiemeléshez. */
export function targetOutline(t: AimTarget): string[] {
  const circle = (r: number) => `M${r * U},0 A${r * U},${r * U} 0 1 0 ${-r * U},0 A${r * U},${r * U} 0 1 0 ${r * U},0 Z`
  if (t.ring === 'DB') return [circle(RINGS.bull)]
  if (t.ring === 'SB') return [circle(RINGS.outerBull), circle(RINGS.bull)]
  const i = Math.max(0, SEGMENTS.findIndex((n) => n === t.number))
  const a0 = i * 18 - 9
  const a1 = i * 18 + 9
  if (t.ring === 'T') return [sector(RINGS.tripleIn, RINGS.tripleOut, a0, a1)]
  if (t.ring === 'D') return [sector(RINGS.doubleIn, RINGS.doubleOut, a0, a1)]
  return [sector(RINGS.outerBull, RINGS.tripleIn, a0, a1), sector(RINGS.tripleOut, RINGS.doubleIn, a0, a1)]
}

/** A kiemelt cél (edzés: a kijelölt célpont): arany kitöltés és vastag körvonal. */
export function TargetHighlight({ target, scale = 1 }: { target: AimTarget; scale?: number }) {
  return (
    <g pointerEvents="none">
      {targetOutline(target).map((d, i) => (
        <path key={i} d={d} fill="#F59E0B" fillOpacity={0.38} stroke="#F59E0B" strokeWidth={3 * scale} className="animate-pulse" />
      ))}
    </g>
  )
}

interface Props {
  darts: readonly (BoardDart | null)[]
  aims: readonly (BoardAim | null)[]
  /** A következő kattintás célt választ (nem találatot). */
  aiming: boolean
  dim?: boolean
  disabled?: boolean
  onTap: (x: number, y: number) => void
  onLongPress: (x: number, y: number) => void
  className?: string
  style?: CSSProperties
  /** Edzés: a kijelölt célpont kiemelése. */
  highlight?: AimTarget | null
}

interface Drag {
  sx: number
  sy: number
  cx: number
  cy: number
  moved: boolean
  long: boolean
  timer: ReturnType<typeof setTimeout> | null
}

/**
 * Kattintható darts tábla (SVG). A tábla körül egy "fal" van: oda kattintva mellé dobás (0 pont), de a hely megmarad.
 * Kattintás = találat / cél · hosszú nyomás = a szelet gyűrűjének felülírása · Zoom: kétszeres nagyítás, húzással mozgatható
 * · billentyűzet: nyilak mozgatják a célkeresztet, Enter jóváhagyja.
 */
export function Dartboard({
  darts,
  aims,
  aiming,
  dim,
  disabled,
  onTap,
  onLongPress,
  className,
  style,
  highlight,
}: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const [zoom, setZoom] = useState(false)
  const [centre, setCentre] = useState({ x: 0, y: 0 })
  const [cursor, setCursor] = useState({
    x: 0,
    y: -(RINGS.tripleIn + RINGS.tripleOut) / 2,
  })
  const [focused, setFocused] = useState(false)
  const drag = useRef<Drag | null>(null)

  const half = zoom ? WALL / 2 : WALL
  const lim = WALL - half
  const k = zoom ? 0.5 : 1 // a jelölők ekkor is ugyanakkorák maradnak a képernyőn

  const pointAt = (clientX: number, clientY: number) => {
    const rect = svg.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return { x: 0, y: 0 }
    return {
      x: centre.x - half + ((clientX - rect.left) / rect.width) * 2 * half,
      y: centre.y - half + ((clientY - rect.top) / rect.height) * 2 * half,
    }
  }
  const stopTimer = () => {
    if (drag.current?.timer) clearTimeout(drag.current.timer)
    if (drag.current) drag.current.timer = null
  }
  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return
    const p = pointAt(e.clientX, e.clientY)
    const d: Drag = {
      sx: e.clientX,
      sy: e.clientY,
      cx: centre.x,
      cy: centre.y,
      moved: false,
      long: false,
      timer: null,
    }
    d.timer = setTimeout(() => {
      if (d.moved) return
      d.long = true
      onLongPress(p.x, p.y)
    }, 550)
    drag.current = d
    if (zoom) e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.sx
    const dy = e.clientY - d.sy
    if (!d.moved && Math.hypot(dx, dy) < 8) return
    d.moved = true
    stopTimer()
    if (!zoom) return
    const rect = svg.current?.getBoundingClientRect()
    if (!rect) return
    const s = (2 * half) / rect.width
    setCentre({ x: clamp(d.cx - dx * s, lim), y: clamp(d.cy - dy * s, lim) })
  }
  const up = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.timer) clearTimeout(d.timer)
    if (d.moved || d.long) return
    const p = pointAt(e.clientX, e.clientY)
    onTap(p.x, p.y)
    if (zoom) setCentre({ x: clamp(p.x, lim), y: clamp(p.y, lim) })
  }
  const cancel = () => {
    stopTimer()
    drag.current = null
  }
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    const step = e.shiftKey ? 0.1 : 0.02
    const dir: Record<string, [number, number] | undefined> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    }
    const v = dir[e.key]
    if (v) {
      e.preventDefault()
      e.stopPropagation()
      const next = {
        x: clamp(cursor.x + v[0] * step, WALL),
        y: clamp(cursor.y + v[1] * step, WALL),
      }
      setCursor(next)
      if (zoom) setCentre({ x: clamp(next.x, lim), y: clamp(next.y, lim) })
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      e.stopPropagation()
      onTap(cursor.x, cursor.y)
    }
  }

  const vb = `${(centre.x - half) * U} ${(centre.y - half) * U} ${2 * half * U} ${2 * half * U}`
  const edge = WALL * U

  return (
    <div
      className={cn('relative aspect-square w-full', className)}
      style={style}
    >
      <div
        data-board
        tabIndex={disabled ? -1 : 0}
        role="application"
        aria-label={`Dartboard, ${aiming ? 'pick your aim' : 'pick where the dart landed'}. Arrow keys move the crosshair, Enter confirms.`}
        onKeyDown={key}
        onFocus={(e) => setFocused(e.currentTarget.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
        className="mt-box-sm h-full w-full overflow-hidden bg-card outline-none focus-visible:ring-4 focus-visible:ring-ring"
      >
        <svg
          ref={svg}
          viewBox={vb}
          data-testid="dartboard"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={cancel}
          onContextMenu={(e) => e.preventDefault()}
          className={cn(
            'block h-full w-full select-none',
            zoom ? 'cursor-grab touch-none' : 'touch-manipulation',
            aiming ? 'cursor-crosshair' : !zoom && 'cursor-pointer',
            disabled && 'pointer-events-none',
          )}
        >
          {/* Fal: ide kattintva mellé dobás */}
          <rect
            x={-edge}
            y={-edge}
            width={2 * edge}
            height={2 * edge}
            fill={COLORS.wall}
          />
          <rect
            x={-edge + 5}
            y={-edge + 5}
            width={2 * edge - 10}
            height={2 * edge - 10}
            fill="none"
            stroke="var(--foreground)"
            strokeOpacity={0.45}
            strokeWidth={1.2}
            strokeDasharray="6 5"
          />
          <text
            x={-edge + 12}
            y={edge - 13}
            fontSize={8}
            fontWeight={700}
            letterSpacing={1}
            fill="var(--foreground)"
            fillOpacity={0.7}
            className="font-mono"
          >
            OFF THE BOARD
          </text>
          <BoardFace opacity={dim ? 0.6 : 1} />
          {highlight ? <TargetHighlight target={highlight} /> : null}

          {/* Cél → találat vonalak, célkeresztek, találat-pontok */}
          <g pointerEvents="none">
            {aims.map((a, i) => {
              const d = darts[i]
              if (!a) return null
              const s = 6 * k
              return (
                <g key={`aim-${i}`}>
                  {d?.x != null && d.y != null ? (
                    <line
                      x1={a.x * U}
                      y1={a.y * U}
                      x2={d.x * U}
                      y2={d.y * U}
                      stroke="white"
                      strokeWidth={1.6 * k}
                      strokeDasharray={`${4 * k} ${3 * k}`}
                    />
                  ) : null}
                  <g transform={`translate(${a.x * U} ${a.y * U})`}>
                    <circle
                      r={s}
                      fill="none"
                      stroke={COLORS.ink}
                      strokeWidth={3.2 * k}
                    />
                    <circle
                      r={s}
                      fill="none"
                      stroke={DART_COLORS[i]}
                      strokeWidth={1.6 * k}
                    />
                    <path
                      d={`M${-s * 1.6},0 H${s * 1.6} M0,${-s * 1.6} V${s * 1.6}`}
                      stroke={COLORS.ink}
                      strokeWidth={3 * k}
                    />
                    <path
                      d={`M${-s * 1.6},0 H${s * 1.6} M0,${-s * 1.6} V${s * 1.6}`}
                      stroke="white"
                      strokeWidth={1.2 * k}
                    />
                  </g>
                </g>
              )
            })}
            {darts.map((d, i) =>
              d?.x != null && d.y != null ? (
                <g
                  key={`dot-${i}-${d.x}-${d.y}`}
                  transform={`translate(${d.x * U} ${d.y * U}) scale(${k})`}
                >
                  <circle r={7.5} fill={COLORS.ink} />
                  <circle r={6.2} fill={DART_COLORS[i]} />
                  <circle
                    r={4.6}
                    fill="white"
                    stroke={COLORS.ink}
                    strokeWidth={0.8}
                  />
                  <text
                    fontSize={7}
                    fontWeight={800}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#1F2937"
                    className="tabular-nums"
                  >
                    {i + 1}
                  </text>
                </g>
              ) : null,
            )}
            {focused && !disabled && (
              <g
                transform={`translate(${cursor.x * U} ${cursor.y * U}) scale(${k})`}
              >
                <path
                  d="M-12,0 H-3 M3,0 H12 M0,-12 V-3 M0,3 V12"
                  stroke={COLORS.ink}
                  strokeWidth={4}
                />
                <path
                  d="M-12,0 H-3 M3,0 H12 M0,-12 V-3 M0,3 V12"
                  stroke="white"
                  strokeWidth={1.6}
                />
              </g>
            )}
          </g>
        </svg>
      </div>
      <p className="sr-only" aria-live="polite">
        {focused ? `Crosshair on ${hitLabel(hitAt(cursor.x, cursor.y))}` : ''}
      </p>
      <button
        type="button"
        aria-pressed={zoom}
        onClick={() => {
          setZoom((z) => !z)
          setCentre(
            zoom
              ? { x: 0, y: 0 }
              : { x: clamp(cursor.x, WALL / 2), y: clamp(cursor.y, WALL / 2) },
          )
        }}
        className={cn(
          'mt-box-sm mt-press absolute bottom-2 right-2 flex items-center gap-1 px-2 py-1 font-mono text-[11px] font-black uppercase tracking-wider text-foreground',
          zoom ? 'bg-warning text-[#1F2937]' : 'bg-card',
        )}
      >
        {zoom ? (
          <ZoomOut className="size-3.5" aria-hidden />
        ) : (
          <ZoomIn className="size-3.5" aria-hidden />
        )}
        Zoom
      </button>
    </div>
  )
}
