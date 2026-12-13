import { TryOnButton } from '../try-on-button'
import { defineUi } from './define-ui'

/** Dart a flighttal: a végleges modell az `art.src`-ben jön, addig ez a rajz. */
function Dart({ color, accent }: { color: string; accent?: string }) {
  return (
    <svg viewBox="0 0 120 40" className="h-10 w-28" aria-hidden>
      <line x1="2" y1="20" x2="62" y2="20" stroke="#0B1220" strokeWidth="3" />
      <rect x="28" y="15" width="24" height="10" rx="2" fill="#9CA3AF" stroke="#0B1220" strokeWidth="2.5" />
      <path d="M62 20 L108 4 L96 20 L108 36 Z" fill={color} stroke="#0B1220" strokeWidth="2.5" strokeLinejoin="round" />
      {accent && <path d="M62 20 L96 8 L90 20 L96 32 Z" fill={accent} />}
    </svg>
  )
}

export const flightUi = defineUi({
  Preview: ({ item }) => <Dart color={item.art.color} accent={item.art.accent} />,
  thumbWidth: 112,
  tryOn: true,
  Action: (p) => <TryOnButton {...p} />,
})
