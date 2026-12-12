const C = 100
const point = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180
  return `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`
}
const wedge = (i: number, r1: number, r2: number) => {
  const a0 = i * 18 - 9
  const a1 = i * 18 + 9
  return `M${point(r2, a0)} A${r2} ${r2} 0 0 1 ${point(r2, a1)} L${point(r1, a1)} A${r1} ${r1} 0 0 0 ${point(r1, a0)} Z`
}
const WEDGES = Array.from({ length: 10 }, (_, k) => wedge(k * 2, 14, 85))
const RINGS = [95, 85, 62, 54, 14, 6]

/** Dartstábla-vízjel a pontszám mögé (a szülő `text-*` színét használja). */
export function DartboardBg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden fill="none" stroke="currentColor">
      {WEDGES.map((d, i) => <path key={i} d={d} fill="currentColor" fillOpacity="0.22" stroke="none" />)}
      {RINGS.map((r, i) => <circle key={r} cx={C} cy={C} r={r} strokeWidth={i < 2 ? 5 : 3} strokeOpacity="0.35" />)}
    </svg>
  )
}