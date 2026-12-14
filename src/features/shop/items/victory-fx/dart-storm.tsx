import type { CSSProperties } from 'react'
import { Backdrop, Dim, Stamp } from '../../components/victory/victory-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'

const DARTS = [0, 60, 120, 180, 240, 300].map((a, i) => ({ a: a + 30, delay: 250 + i * 150 }))

/** Egy céltábla, a nyilak sorban belecsapódnak. */
function Layers({ color }: { color: string }) {
  return (
    <>
      <div aria-hidden className="vf-board">
        <i style={{ inset: '6%', border: '2.2vmin solid #16A34A', opacity: 0.85 }} />
        <i style={{ inset: '30%', border: '2.2vmin solid #DC2626', opacity: 0.85 }} />
        <i style={{ inset: '44%', background: '#16A34A' }} />
        <i style={{ inset: '47.5%', background: '#DC2626' }} />
      </div>
      {DARTS.map((d, i) => (
        <span key={i} aria-hidden className="vf-dart" style={{ '--a': `${d.a}deg`, '--r': '34vmin', '--delay': `${d.delay}ms` } as CSSProperties}>
          <svg viewBox="0 0 84 28">
            <line x1="2" y1="14" x2="46" y2="14" stroke="#0B1220" strokeWidth="2.5" />
            <rect x="20" y="10" width="18" height="8" rx="2" fill="#CBD5E1" stroke="#0B1220" strokeWidth="2" />
            <path d="M46 14 L82 2 L72 14 L82 26 Z" fill={i % 2 ? color : '#FACC15'} stroke="#0B1220" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </span>
      ))}
    </>
  )
}

function Scene({ title, subtitle, color, reduced }: SceneProps) {
  return (
    <>
      <Dim />
      {!reduced && <Backdrop><Layers color={color} /></Backdrop>}
      <Stamp title={title} subtitle={subtitle} shake={!reduced} />
    </>
  )
}

export default defineItem('victoryFx', {
  id: 'dart-storm',
  name: 'Dart Storm',
  rarity: 'EPIC',
  price: 1200,
  description: 'Six darts hit the board, the screen shakes, the winner slams in.',
  art: { color: '#EF4444', label: 'WINNER' },
  fx: {
    delay: 1500,
    Scene,
    css: `
.vf-board { position: absolute; width: 78vmin; height: 78vmin; border-radius: 50%; background: repeating-conic-gradient(#111827 0 9deg, #F3E8C8 9deg 18deg); box-shadow: 0 0 0 5px #0B1220; animation: vf-board var(--vf-ms) cubic-bezier(0.2, 1.1, 0.4, 1) both; opacity: 0.92; }
.vf-board i { position: absolute; border-radius: 50%; }
@keyframes vf-board { 0% { transform: scale(0.2) rotate(-60deg); opacity: 0; } 14% { opacity: 0.92; } 22% { transform: scale(1) rotate(0deg); } 100% { transform: scale(1.04) rotate(0deg); opacity: 0.92; } }
.vf-dart { position: absolute; left: 50%; top: 50%; width: 0; height: 0; animation: vf-dart-fly var(--vf-ms) linear var(--delay) both; }
.vf-dart svg { position: absolute; left: 0; top: -20px; width: clamp(90px, 16vmin, 150px); height: auto; }
@keyframes vf-dart-fly {
  0% { transform: rotate(var(--a)) translateX(calc(var(--r) + 110vmax)); opacity: 0; }
  2% { opacity: 1; }
  9% { transform: rotate(var(--a)) translateX(calc(var(--r) + 1.4vmin)); }
  11%, 100% { transform: rotate(var(--a)) translateX(var(--r)); opacity: 1; }
}
.vf-shake { animation: vf-shake 380ms linear 1500ms both; }
@keyframes vf-shake { 0%, 100% { transform: translate(0, 0); } 20% { transform: translate(-7px, 4px); } 40% { transform: translate(6px, -5px); } 60% { transform: translate(-4px, -3px); } 80% { transform: translate(3px, 3px); } }
`,
  },
  order: 2,
})
