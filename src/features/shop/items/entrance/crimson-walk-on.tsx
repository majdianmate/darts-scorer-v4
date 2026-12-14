import { useMemo, type CSSProperties } from 'react'
import { Dim, Plate } from '../../components/entrance/entrance-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'
import { rand } from '../../lib/rand'

/** Két ajtó nyílik szét, fénykévével és parázzsal; a név ezután vonul be. */
function Layers() {
  const embers = useMemo(() => Array.from({ length: 40 }, () => ({ left: rand(0, 100), size: rand(4, 10), delay: rand(0.5, 1.9), dur: rand(1.5, 2.5), dx: rand(-8, 8) })), [])
  return (
    <>
      <span aria-hidden className="cw-beam" />
      <span aria-hidden className="cw-floor" />
      {embers.map((d, i) => (
        <span key={i} aria-hidden className="cw-ember" style={{ left: `${d.left}%`, width: d.size, height: d.size, '--dur': `${d.dur}s`, '--delay': `${d.delay}s`, '--dx': `${d.dx}vw` } as CSSProperties} />
      ))}
      <span aria-hidden className="cw-door l" />
      <span aria-hidden className="cw-door r" />
    </>
  )
}

function Scene({ title, subtitle, reduced }: SceneProps) {
  return (
    <>
      <Dim />
      {!reduced && <Layers />}
      <Plate title={title} subtitle={subtitle} />
    </>
  )
}

export default defineItem('entrance', {
  id: 'crimson-walk-on',
  name: 'Crimson Walk-On',
  rarity: 'MYTHIC',
  price: 6000,
  passOnly: true,
  description: 'Crimson doors swing open, a spotlight drops and your name walks onto the stage in a cloud of embers.',
  art: { color: '#E11D48', label: 'ENTERS' },
  fx: {
    Scene,
    css: `
.en-fx-crimson-walk-on { --en-dim: rgb(10 2 5 / 0.86); --en-plate-bg: linear-gradient(135deg, #7F1226, #E11D48 55%, #7F1226); --en-plate-fg: #FFF1F2; --en-edge: #1A0408; --en-glow: rgb(225 29 72 / 0.55); }
.cw-door { position: absolute; top: 0; bottom: 0; width: 51%; z-index: 5;
  background: repeating-linear-gradient(90deg, rgb(0 0 0 / 0.16) 0 2px, transparent 2px 38px), linear-gradient(180deg, #5E0E1F, #A3142F 50%, #4A0A18);
  border: 0 solid #1A0408; }
.cw-door.l { left: 0; border-right-width: 5px; animation: cw-door-l var(--en-ms) cubic-bezier(0.7, 0, 0.2, 1) both; }
.cw-door.r { right: 0; border-left-width: 5px; animation: cw-door-r var(--en-ms) cubic-bezier(0.7, 0, 0.2, 1) both; }
@keyframes cw-door-l { 0% { transform: translateX(0); opacity: 0; } 8% { opacity: 1; } 16% { transform: translateX(0); } 38%, 100% { transform: translateX(-104%); opacity: 1; } }
@keyframes cw-door-r { 0% { transform: translateX(0); opacity: 0; } 8% { opacity: 1; } 16% { transform: translateX(0); } 38%, 100% { transform: translateX(104%); opacity: 1; } }
.cw-beam { position: absolute; top: -6vh; left: 50%; width: min(80vw, 90vh); height: 112vh; margin-left: calc(min(80vw, 90vh) / -2); z-index: 2; opacity: 0;
  clip-path: polygon(44% 0, 56% 0, 100% 100%, 0 100%); background: linear-gradient(to bottom, rgb(255 226 230 / 0.55), rgb(225 29 72 / 0.18) 70%, transparent);
  animation: cw-beam var(--en-ms) ease-out both; }
@keyframes cw-beam { 0%, 24% { opacity: 0; transform: scaleX(0.4); } 46% { opacity: 1; transform: scaleX(1); } 88% { opacity: 0.8; } 100% { opacity: 0; } }
.cw-floor { position: absolute; left: 50%; bottom: 8vh; width: 90vmin; height: 26vmin; margin-left: -45vmin; z-index: 2; border-radius: 50%; opacity: 0;
  background: radial-gradient(closest-side, rgb(225 29 72 / 0.7), rgb(127 18 38 / 0.35) 60%, transparent); animation: cw-floor var(--en-ms) ease-out both; }
@keyframes cw-floor { 0%, 30% { opacity: 0; transform: scale(0.3); } 56% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.2); } }
.cw-ember { position: absolute; bottom: -3vh; z-index: 3; border-radius: 50%; background: #FB7185; box-shadow: 0 0 8px 2px rgb(225 29 72 / 0.85); animation: cw-rise var(--dur) ease-out var(--delay) both; }
@keyframes cw-rise { 0% { transform: translate3d(0, 0, 0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate3d(var(--dx), -80vh, 0); opacity: 0; } }
`,
  },
  order: 3,
})
