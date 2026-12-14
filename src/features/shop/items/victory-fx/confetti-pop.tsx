import { useMemo, type CSSProperties } from 'react'
import { Backdrop, Dim, Stamp } from '../../components/victory/victory-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'
import { rand } from '../../lib/rand'

const CONFETTI = ['#FFC857', '#FF5D5D', '#2DD4BF', '#7C5CFF', '#FF8FD1', '#7BE05B', '#FFFFFF']

/** Konfetti-zápor a csapat színeivel. */
function Layers({ color }: { color: string }) {
  const pieces = useMemo(
    () => Array.from({ length: 70 }, (_, i) => ({
      left: rand(0, 100), delay: rand(0, 0.7), dur: rand(1.3, 2.3), dx: rand(-15, 15), rot: rand(-720, 720), size: rand(7, 15),
      bg: i % 3 === 0 ? color : CONFETTI[i % CONFETTI.length]!, round: i % 4 === 0,
    })),
    [color],
  )
  return (
    <>
      {pieces.map((p, i) => (
        <span key={i} className="vf-piece" style={{ left: `${p.left}%`, width: p.size, height: p.round ? p.size : p.size * 0.5, background: p.bg, borderRadius: p.round ? '50%' : undefined, '--dur': `${p.dur}s`, '--delay': `${p.delay}s`, '--dx': `${p.dx}vw`, '--rot': `${p.rot}deg` } as CSSProperties} />
      ))}
    </>
  )
}

function Scene({ title, subtitle, color, reduced }: SceneProps) {
  return (
    <>
      <Dim />
      {!reduced && <Backdrop><Layers color={color} /></Backdrop>}
      <Stamp title={title} subtitle={subtitle} />
    </>
  )
}

export default defineItem('victoryFx', {
  id: 'confetti-pop',
  name: 'Confetti Pop',
  rarity: 'COMMON',
  price: 150,
  description: 'A confetti shower in your team colours when you finish the match.',
  art: { color: '#FACC15', label: 'WINNER' },
  fx: {
    delay: 200,
    Scene,
    css: `
.vf-piece { position: absolute; top: -4vh; border-radius: 1px; animation: vf-fall var(--dur) linear var(--delay) both; will-change: transform; }
@keyframes vf-fall { 0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 1; } 85% { opacity: 1; } 100% { transform: translate3d(var(--dx), 108vh, 0) rotate(var(--rot)); opacity: 0; } }
`,
  },
  order: 0,
})
