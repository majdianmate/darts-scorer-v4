import { useMemo, type CSSProperties } from 'react'
import { Backdrop, Dim, Stamp } from '../../components/victory/victory-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'
import { rand } from '../../lib/rand'

/** Pasztell hullám, kifelé repülő kristályszilánkok, táguló gyűrű és felszálló csillagok. */
function Layers() {
  const shards = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2 + rand(-0.2, 0.2)
        const dist = rand(34, 70)
        return { dx: Math.cos(a) * dist, dy: Math.sin(a) * dist, size: rand(4, 10), rot: rand(-260, 260), delay: rand(0, 0.25), pink: i % 2 === 0 }
      }),
    [],
  )
  const stars = useMemo(() => Array.from({ length: 26 }, () => ({ left: rand(0, 100), size: rand(8, 20), delay: rand(0.2, 1.8), dur: rand(1.6, 2.8), dx: rand(-6, 6) })), [])
  return (
    <>
      <span aria-hidden className="cb-wash" />
      <span aria-hidden className="cb-ring" />
      <span aria-hidden className="cb-ring b" />
      {shards.map((s, i) => (
        <span key={i} aria-hidden className={`cb-shard ${s.pink ? 'pink' : ''}`} style={{ width: `${s.size}vmin`, height: `${s.size * 1.3}vmin`, '--dx': `${s.dx}vmin`, '--dy': `${s.dy}vmin`, '--rot': `${s.rot}deg`, '--delay': `${s.delay}s` } as CSSProperties} />
      ))}
      {stars.map((s, i) => (
        <span key={i} aria-hidden className="cb-star" style={{ left: `${s.left}%`, width: s.size, height: s.size, '--dur': `${s.dur}s`, '--delay': `${s.delay}s`, '--dx': `${s.dx}vw` } as CSSProperties} />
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
  id: 'crystal-bloom',
  name: 'Crystal Bloom',
  rarity: 'MYTHIC',
  price: 6000,
  passOnly: true,
  description: 'A pastel wave blooms across the screen, crystal shards burst outward and stars drift up as your name lands.',
  art: { color: '#7DD3FC', label: 'WINNER' },
  fx: {
    delay: 800,
    stamp: '#7DD3FC',
    rootClass: 'vf-crystal',
    Scene,
    css: `
.vf-crystal .vf-stamp { background: linear-gradient(135deg, #7DD3FC, #F9A8D4 55%, #BAE6FD); color: #0B2A4A; border-color: #0B1220; box-shadow: 8px 8px 0 #0B1220, 0 0 44px rgb(125 211 252 / 0.6); }
.cb-wash { position: absolute; width: 130vmax; height: 130vmax; border-radius: 50%; background: radial-gradient(circle, rgb(249 168 212 / 0.75), rgb(125 211 252 / 0.5) 42%, transparent 70%); animation: cb-wash var(--vf-ms) ease-out both; }
@keyframes cb-wash { 0% { transform: scale(0.1); opacity: 0; } 22% { opacity: 1; } 55% { transform: scale(0.9); opacity: 0.9; } 100% { transform: scale(1.2); opacity: 0; } }
.cb-ring { position: absolute; left: 50%; top: 50%; width: 30vmin; height: 30vmin; margin: -15vmin 0 0 -15vmin; border-radius: 50%; border: 1.2vmin solid #E0F2FE; opacity: 0; animation: cb-ring 1100ms ease-out 250ms both; }
.cb-ring.b { border-color: #F9A8D4; animation-delay: 450ms; }
@keyframes cb-ring { 0% { transform: scale(0.2); opacity: 0.95; } 100% { transform: scale(5); opacity: 0; } }
.cb-shard { position: absolute; left: 50%; top: 50%; margin: -3vmin 0 0 -3vmin; clip-path: polygon(50% 0, 100% 100%, 0 100%); background: linear-gradient(160deg, #fff, #7DD3FC 55%, #38BDF8); opacity: 0; animation: cb-shard 1500ms cubic-bezier(0.15, 0.7, 0.3, 1) var(--delay) both; }
.cb-shard.pink { background: linear-gradient(160deg, #fff, #F9A8D4 55%, #F472B6); }
@keyframes cb-shard { 0% { transform: translate(0, 0) rotate(0deg) scale(0.3); opacity: 0; } 12% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--rot)) scale(1); opacity: 0; } }
.cb-star { position: absolute; bottom: -4vh; background: #fff; clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%); filter: drop-shadow(0 0 6px #7DD3FC); animation: cb-rise var(--dur) ease-out var(--delay) both; }
@keyframes cb-rise { 0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate3d(var(--dx), -75vh, 0) rotate(180deg); opacity: 0; } }
`,
  },
})
