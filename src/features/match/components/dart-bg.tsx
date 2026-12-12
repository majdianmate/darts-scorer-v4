/**
 * Nagy, átlós nyíl-vízjel a pontszám mögé (a szülő `text-*` színét használja).
 * Hegy balra lent, szárny jobbra fent; csak halvány kitöltés, így a szám olvasható marad.
 */
export function DartBg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden fill="currentColor">
      <g transform="rotate(-45 200 200)">
        {/* hegy */}
        <path d="M18 200 L62 192 L62 208 Z" fillOpacity="0.9" />
        {/* test (barrel) rovátkákkal */}
        <rect x="62" y="186" width="116" height="28" rx="6" fillOpacity="0.8" />
        {[84, 100, 116, 132, 148].map((x) => (
          <rect key={x} x={x} y="186" width="5" height="28" fill="#000" fillOpacity="0.22" />
        ))}
        {/* szár */}
        <rect x="178" y="195" width="62" height="10" fillOpacity="0.7" />
        {/* szárny */}
        <path d="M232 200 L262 164 L350 152 L326 200 L350 248 L262 236 Z" fillOpacity="0.85" />
        <path d="M232 200 L262 164 L350 152 L326 200 Z" fill="#000" fillOpacity="0.14" />
      </g>
    </svg>
  )
}
