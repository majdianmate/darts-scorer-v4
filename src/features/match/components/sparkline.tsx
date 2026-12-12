interface Props {
    values: number[]
    color?: string
    width?: number
    height?: number
    /** Igaz: a vonal kitölti a rendelkezésre álló szélességet (a `width` ilyenkor nem számít). */
    fluid?: boolean
    /** Igaz: a vonal alatti terület halványan kitöltve. */
    area?: boolean
    className?: string
  }
  
  /** Kis vonaldiagram a legutóbbi körökről. */
  export function Sparkline({ values, color = '#F59E0B', width = 64, height = 22, fluid = false, area = false, className }: Props) {
    if (values.length < 2) return fluid ? <span className={className} style={{ height }} /> : null
    const max = Math.max(...values, 1)
    const w = fluid ? 100 : width
    const step = w / (values.length - 1)
    const points = values.map((v, i) => `${(i * step).toFixed(1)},${(height - 2 - (v / max) * (height - 4)).toFixed(1)}`).join(' ')
    return (
      <svg
        width={fluid ? '100%' : width}
        height={height}
        viewBox={`0 0 ${w} ${height}`}
        preserveAspectRatio={fluid ? 'none' : undefined}
        className={className}
        aria-hidden
      >
        {area && <polygon points={`0,${height} ${points} ${w},${height}`} fill={color} fillOpacity={0.25} />}
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect={fluid ? 'non-scaling-stroke' : undefined}
        />
      </svg>
    )
  }