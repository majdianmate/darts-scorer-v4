import { useMemo, type CSSProperties } from 'react'
import { Backdrop, Dim, Stamp } from '../../components/victory/victory-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'
import { rand } from '../../lib/rand'

/** Vörös hullám, két keresztbe vágó penge és felszálló parázs. */
function Layers() {
  const embers = useMemo(() => Array.from({ length: 46 }, () => ({ left: rand(0, 100), size: rand(4, 10), delay: rand(0, 1.6), dur: rand(1.6, 2.8), dx: rand(-8, 8) })), [])
  return (
    <>
      <span aria-hidden className="vf-wash" />
      <span aria-hidden className="vf-slash a" />
      <span aria-hidden className="vf-slash b" />
      {embers.map((d, i) => (
        <span key={i} aria-hidden className="vf-ember" style={{ left: `${d.left}%`, width: d.size, height: d.size, '--dur': `${d.dur}s`, '--delay': `${d.delay}s`, '--dx': `${d.dx}vw` } as CSSProperties} />
      ))}
    </>
  )
}

function Scene({ title, subtitle, reduced }: SceneProps) {
  return (
    <>
      <Dim />
      {!reduced && <Backdrop><Layers /></Backdrop>}
      <Stamp title={title} subtitle={subtitle} />
    </>
  )
}

export default defineItem('victoryFx', {
  id: 'crimson-reign',
  name: 'Crimson Reign',
  rarity: 'MYTHIC',
  price: 6000,
  passOnly: true,
  description: 'The screen floods crimson, blades slash across it and embers rise as your name lands.',
  art: { color: '#E11D48', label: 'WINNER' },
  fx: {
    delay: 800,
    stamp: '#BE123C',
    rootClass: 'vf-crimson',
    Scene,
    css: `
.vf-crimson .vf-stamp { background: linear-gradient(135deg, #7F1226, #E11D48 50%, #7F1226); color: #FFF1F2; border-color: #1A0408; box-shadow: 8px 8px 0 #1A0408, 0 0 40px rgb(225 29 72 / 0.55); }
.vf-wash { position: absolute; width: 130vmax; height: 130vmax; border-radius: 50%; background: radial-gradient(circle, rgb(225 29 72 / 0.8), rgb(127 18 38 / 0.55) 40%, transparent 70%); animation: vf-wash var(--vf-ms) ease-out both; }
@keyframes vf-wash { 0% { transform: scale(0.1); opacity: 0; } 22% { opacity: 1; } 55% { transform: scale(0.9); opacity: 0.9; } 100% { transform: scale(1.2); opacity: 0; } }
.vf-slash { position: absolute; left: 50%; top: 50%; width: 150vmax; height: 2.2vmin; margin-left: -75vmax; background: linear-gradient(90deg, transparent, #fff 45%, #FB7185 55%, transparent); transform-origin: 50% 50%; opacity: 0; animation: vf-slash 900ms cubic-bezier(0.2, 0.9, 0.2, 1) var(--d) both; }
.vf-slash.a { --d: 150ms; --r: -26deg; }
.vf-slash.b { --d: 330ms; --r: 26deg; }
@keyframes vf-slash { 0% { transform: rotate(var(--r)) scaleX(0); opacity: 1; } 35% { transform: rotate(var(--r)) scaleX(1); opacity: 1; } 100% { transform: rotate(var(--r)) scaleX(1.05); opacity: 0; } }
.vf-ember { position: absolute; bottom: -3vh; border-radius: 50%; background: #FB7185; box-shadow: 0 0 8px 2px rgb(225 29 72 / 0.85); animation: vf-crimson-rise var(--dur) ease-out var(--delay) both; }
@keyframes vf-crimson-rise { 0% { transform: translate3d(0, 0, 0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate3d(var(--dx), -70vh, 0); opacity: 0; } }
`,
  },
  order: 4,
})
