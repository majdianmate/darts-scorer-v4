import { labelCls } from './stat-tile'

const W = 320
const H = 150
const PAD = { l: 34, r: 10, t: 10, b: 22 }

const TEAL = '#2DD4BF'
const AMBER = '#F59E0B'

function niceMax(v: number): number {
  if (v <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(v))
  const f = v / p
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p
}

interface Series {
  name: string
  values: readonly (number | null)[]
  color?: string
  dashed?: boolean
}

/** Vonaldiagram közös x-tengellyel (kör sorszám), opcionális trendvonallal az első sorozatra. */
export function LineChart({
  title,
  series,
  unit = '',
  xLabel = 'Round',
  trend = false,
  max,
  pct = false,
}: {
  title: string
  series: readonly Series[]
  unit?: string
  xLabel?: string
  trend?: boolean
  max?: number
  pct?: boolean
}) {
  const n = Math.max(0, ...series.map((s) => s.values.length))
  const all = series.flatMap((s) =>
    s.values.filter((v): v is number => v !== null),
  )
  if (n < 2 || all.length < 2) {
    return (
      <div className="brut-sm bg-card p-3">
        <p className={labelCls}>{title}</p>
        <p className="py-8 text-center font-mono text-xs font-bold text-muted-foreground">
          Needs at least 2 rounds
        </p>
      </div>
    )
  }
  const top = max ?? niceMax(Math.max(...all))
  const iw = W - PAD.l - PAD.r
  const ih = H - PAD.t - PAD.b
  const x = (i: number) => PAD.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw)
  const y = (v: number) => PAD.t + ih - (Math.min(v, top) / top) * ih
  const fmt = (v: number) =>
    pct ? `${Math.round(v * 100)}%` : `${v % 1 === 0 ? v : v.toFixed(1)}${unit}`
  const first = series.at(0)
  let trendLine: { y1: number; y2: number } | null = null
  if (trend && first) {
    const pts = first.values
      .map((v, i) => [i, v] as const)
      .filter((p): p is readonly [number, number] => p[1] !== null)
    if (pts.length >= 3) {
      const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length
      const my = pts.reduce((a, p) => a + p[1], 0) / pts.length
      const sxx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0)
      const sxy = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0)
      const k = sxx > 0 ? sxy / sxx : 0
      trendLine = { y1: my + k * (0 - mx), y2: my + k * (n - 1 - mx) }
    }
  }
  const ticks = [0, 0.5, 1].map((f) => f * top)
  const step = Math.max(1, Math.ceil(n / 8))
  return (
    <div className="brut-sm bg-card p-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className={labelCls}>{title}</p>
        {series.length > 1 ? (
          <p className="flex gap-2 font-mono text-[10px] font-bold">
            {series.map((s, i) => (
              <span
                key={s.name}
                style={{ color: s.color ?? (i === 0 ? AMBER : TEAL) }}
              >
                ● {s.name}
              </span>
            ))}
          </p>
        ) : null}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 w-full"
        role="img"
        aria-label={title}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={PAD.l}
              x2={W - PAD.r}
              y1={y(t)}
              y2={y(t)}
              stroke="currentColor"
              strokeOpacity={0.15}
            />
            <text
              x={PAD.l - 4}
              y={y(t)}
              fontSize={9}
              textAnchor="end"
              dominantBaseline="central"
              fill="currentColor"
              fillOpacity={0.6}
              className="font-mono"
            >
              {fmt(t)}
            </text>
          </g>
        ))}
        {Array.from({ length: n }, (_, i) => i)
          .filter((i) => i % step === 0 || i === n - 1)
          .map((i) => (
            <text
              key={i}
              x={x(i)}
              y={H - 6}
              fontSize={9}
              textAnchor="middle"
              fill="currentColor"
              fillOpacity={0.6}
              className="font-mono"
            >
              {i + 1}
            </text>
          ))}
        {trendLine ? (
          <line
            x1={x(0)}
            x2={x(n - 1)}
            y1={y(trendLine.y1)}
            y2={y(trendLine.y2)}
            stroke="currentColor"
            strokeOpacity={0.5}
            strokeDasharray="4 3"
          />
        ) : null}
        {series.map((s, si) => {
          const color = s.color ?? (si === 0 ? AMBER : TEAL)
          let d = ''
          let pen = false
          s.values.forEach((v, i) => {
            if (v === null) {
              pen = false
              return
            }
            d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)} `
            pen = true
          })
          return (
            <g key={s.name}>
              <path
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={2.4}
                strokeDasharray={s.dashed ? '5 3' : undefined}
                strokeLinejoin="round"
              />
              {s.values.map((v, i) =>
                v === null ? null : (
                  <circle
                    key={i}
                    cx={x(i)}
                    cy={y(v)}
                    r={n > 30 ? 1.6 : 3}
                    fill={color}
                    stroke="var(--ink)"
                    strokeWidth={1}
                  />
                ),
              )}
            </g>
          )
        })}
      </svg>
      <p className="text-center font-mono text-[10px] font-bold uppercase text-muted-foreground">
        {xLabel}
      </p>
    </div>
  )
}

interface Bar {
  label: string
  value: number | null
  sub?: string
  color?: string
}

/** Oszlopdiagram feliratokkal; a null érték üres oszlop. */
export function BarChart({
  title,
  bars,
  pct = false,
  unit = '',
  max,
  hint,
}: {
  title: string
  bars: readonly Bar[]
  pct?: boolean
  unit?: string
  max?: number
  hint?: string
}) {
  const vals = bars.map((b) => b.value ?? 0)
  const top = max ?? (pct ? 1 : niceMax(Math.max(0.0001, ...vals)))
  const bw = Math.min(46, (W - PAD.l - PAD.r) / Math.max(1, bars.length) - 4)
  const iw = W - PAD.l - PAD.r
  const ih = H - PAD.t - PAD.b
  const fmt = (v: number) =>
    pct ? `${Math.round(v * 100)}%` : `${v % 1 === 0 ? v : v.toFixed(1)}${unit}`
  return (
    <div className="brut-sm bg-card p-3">
      <p className={labelCls}>{title}</p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 w-full"
        role="img"
        aria-label={title}
      >
        <line
          x1={PAD.l}
          x2={W - PAD.r}
          y1={PAD.t + ih}
          y2={PAD.t + ih}
          stroke="currentColor"
          strokeOpacity={0.4}
        />
        {[0.5, 1].map((f) => (
          <g key={f}>
            <line
              x1={PAD.l}
              x2={W - PAD.r}
              y1={PAD.t + ih - f * ih}
              y2={PAD.t + ih - f * ih}
              stroke="currentColor"
              strokeOpacity={0.12}
            />
            <text
              x={PAD.l - 4}
              y={PAD.t + ih - f * ih}
              fontSize={9}
              textAnchor="end"
              dominantBaseline="central"
              fill="currentColor"
              fillOpacity={0.6}
              className="font-mono"
            >
              {fmt(f * top)}
            </text>
          </g>
        ))}
        {bars.map((b, i) => {
          const cx = PAD.l + ((i + 0.5) / bars.length) * iw
          const h = b.value === null ? 0 : (Math.min(b.value, top) / top) * ih
          return (
            <g key={b.label}>
              <rect
                x={cx - bw / 2}
                y={PAD.t + ih - h}
                width={bw}
                height={Math.max(h, b.value === null ? 0 : 1)}
                fill={b.color ?? (i % 2 ? TEAL : AMBER)}
                stroke="var(--ink)"
                strokeWidth={1.5}
              />
              <text
                x={cx}
                y={PAD.t + ih - h - 3}
                fontSize={9}
                fontWeight={800}
                textAnchor="middle"
                fill="currentColor"
                className="font-mono"
              >
                {b.value === null ? '—' : fmt(b.value)}
              </text>
              <text
                x={cx}
                y={H - 6}
                fontSize={9}
                textAnchor="middle"
                fill="currentColor"
                fillOpacity={0.7}
                className="font-mono"
              >
                {b.label}
              </text>
            </g>
          )
        })}
      </svg>
      {hint ? (
        <p className="text-center font-mono text-[10px] font-bold text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/** Távolság-hisztogram a medián és a 90. percentilis jelölésével. */
export function HistogramChart({
  title,
  bins,
  medianMm,
  p90Mm,
}: {
  title: string
  bins: readonly { from: number; to: number; count: number }[]
  medianMm: number
  p90Mm: number
}) {
  const maxC = Math.max(1, ...bins.map((b) => b.count))
  const top = bins.at(-1)?.to ?? 1
  const iw = W - PAD.l - PAD.r
  const ih = H - PAD.t - PAD.b
  const x = (mm: number) => PAD.l + (mm / top) * iw
  return (
    <div className="brut-sm bg-card p-3">
      <p className={labelCls}>{title}</p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 w-full"
        role="img"
        aria-label={title}
      >
        <line
          x1={PAD.l}
          x2={W - PAD.r}
          y1={PAD.t + ih}
          y2={PAD.t + ih}
          stroke="currentColor"
          strokeOpacity={0.4}
        />
        {bins.map((b) => {
          const h = (b.count / maxC) * ih
          return (
            <rect
              key={b.from}
              x={x(b.from) + 0.5}
              y={PAD.t + ih - h}
              width={Math.max(1, x(b.to) - x(b.from) - 1)}
              height={h}
              fill={AMBER}
              stroke="var(--ink)"
              strokeWidth={1}
            />
          )
        })}
        {[
          { v: medianMm, l: 'median', c: TEAL },
          { v: p90Mm, l: 'P90', c: '#F472B6' },
        ].map((m) => (
          <g key={m.l}>
            <line
              x1={x(m.v)}
              x2={x(m.v)}
              y1={PAD.t}
              y2={PAD.t + ih}
              stroke={m.c}
              strokeWidth={2}
              strokeDasharray="4 3"
            />
            <text
              x={x(m.v) + 3}
              y={PAD.t + 8}
              fontSize={9}
              fontWeight={800}
              fill={m.c}
              className="font-mono"
            >
              {m.l} {m.v.toFixed(0)}
            </text>
          </g>
        ))}
        {[0, 0.5, 1].map((f) => (
          <text
            key={f}
            x={x(f * top)}
            y={H - 6}
            fontSize={9}
            textAnchor={f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}
            fill="currentColor"
            fillOpacity={0.6}
            className="font-mono"
          >
            {Math.round(f * top)} mm
          </text>
        ))}
        <text
          x={PAD.l - 4}
          y={PAD.t}
          fontSize={9}
          textAnchor="end"
          dominantBaseline="central"
          fill="currentColor"
          fillOpacity={0.6}
          className="font-mono"
        >
          {maxC}
        </text>
      </svg>
      <p className="text-center font-mono text-[10px] font-bold text-muted-foreground">
        Darts by distance from aim
      </p>
    </div>
  )
}
