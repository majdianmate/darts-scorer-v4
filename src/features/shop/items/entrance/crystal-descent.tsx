import { useMemo, type CSSProperties } from 'react'
import { Dim, Plate } from '../../components/entrance/entrance-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'
import { rand } from '../../lib/rand'

/** Fénykévében lassan leereszkedik egy kristály, megreped és szilánkokra robban; a név ezután vonul be. */
function Layers() {
  const shards = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => {
        const a = (i / 20) * Math.PI * 2 + rand(-0.15, 0.15)
        const dist = rand(30, 62)
        return { dx: Math.cos(a) * dist, dy: Math.sin(a) * dist, size: rand(3, 8), rot: rand(-320, 320), pink: i % 2 === 0 }
      }),
    [],
  )
  const dust = useMemo(() => Array.from({ length: 34 }, () => ({ left: rand(0, 100), size: rand(5, 14), delay: rand(0.8, 2), dur: rand(1.5, 2.6), dx: rand(-6, 6) })), [])
  return (
    <>
      <span aria-hidden className="cd-beam" />
      <span aria-hidden className="cd-floor" />
      <span aria-hidden className="cd-gem" />
      <span aria-hidden className="cd-flash" />
      {shards.map((s, i) => (
        <span key={i} aria-hidden className={`cd-shard ${s.pink ? 'pink' : ''}`} style={{ width: `${s.size}vmin`, height: `${s.size * 1.35}vmin`, '--dx': `${s.dx}vmin`, '--dy': `${s.dy}vmin`, '--rot': `${s.rot}deg` } as CSSProperties} />
      ))}
      {dust.map((d, i) => (
        <span key={i} aria-hidden className="cd-dust" style={{ left: `${d.left}%`, width: d.size, height: d.size, '--dur': `${d.dur}s`, '--delay': `${d.delay}s`, '--dx': `${d.dx}vw` } as CSSProperties} />
      ))}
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
  id: 'crystal-descent',
  name: 'Crystal Descent',
  rarity: 'MYTHIC',
  price: 6000,
  passOnly: true,
  description: 'A crystal lowers through a beam of light, cracks and bursts into shards as your name walks onto the stage.',
  art: { color: '#7DD3FC', label: 'ENTERS' },
  fx: {
    Scene,
    css: `
.en-fx-crystal-descent { --en-dim: rgb(5 12 30 / 0.88); --en-plate-bg: linear-gradient(135deg, #7DD3FC, #F9A8D4 60%, #BAE6FD); --en-plate-fg: #0B2A4A; --en-edge: #0B1220; --en-glow: rgb(125 211 252 / 0.6); }
.cd-beam { position: absolute; top: -6vh; left: 50%; width: min(70vw, 80vh); height: 112vh; margin-left: calc(min(70vw, 80vh) / -2); z-index: 2; opacity: 0;
  clip-path: polygon(44% 0, 56% 0, 100% 100%, 0 100%); background: linear-gradient(to bottom, rgb(224 242 254 / 0.6), rgb(249 168 212 / 0.2) 70%, transparent);
  animation: cd-beam var(--en-ms) ease-out both; }
@keyframes cd-beam { 0% { opacity: 0; transform: scaleX(0.3); } 12%, 30% { opacity: 1; transform: scaleX(1); } 60% { opacity: 0.6; } 90%, 100% { opacity: 0; } }
.cd-floor { position: absolute; left: 50%; bottom: 8vh; width: 90vmin; height: 26vmin; margin-left: -45vmin; z-index: 2; border-radius: 50%; opacity: 0;
  background: radial-gradient(closest-side, rgb(125 211 252 / 0.65), rgb(249 168 212 / 0.3) 60%, transparent); animation: cd-floor var(--en-ms) ease-out both; }
@keyframes cd-floor { 0%, 14% { opacity: 0; transform: scale(0.3); } 32% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.2); } }
.cd-gem { position: absolute; left: 50%; top: 50%; width: 24vmin; height: 28vmin; margin: -14vmin 0 0 -12vmin; z-index: 4; opacity: 0;
  clip-path: polygon(25% 0, 75% 0, 100% 34%, 50% 100%, 0 34%);
  background: linear-gradient(135deg, #fff, #7DD3FC 35%, #F9A8D4 65%, #E0F2FE),
    repeating-linear-gradient(60deg, rgb(255 255 255 / 0.35) 0 2px, transparent 2px 22px);
  background-blend-mode: soft-light; filter: drop-shadow(0 0 3vmin rgb(125 211 252 / 0.9));
  animation: cd-gem var(--en-ms) cubic-bezier(0.3, 0.7, 0.3, 1) both; }
@keyframes cd-gem {
  0% { transform: translateY(-70vh) rotateY(0deg) scale(0.9); opacity: 0; }
  6% { opacity: 1; }
  24% { transform: translateY(0) rotateY(300deg) scale(1); opacity: 1; }
  27% { transform: translateY(0) rotateY(360deg) scale(1.16); opacity: 1; }
  30%, 100% { transform: translateY(0) rotateY(360deg) scale(1.6); opacity: 0; }
}
.cd-flash { position: absolute; inset: 0; z-index: 5; background: radial-gradient(circle, #fff, rgb(125 211 252 / 0.6) 40%, transparent 70%); opacity: 0; animation: cd-flash var(--en-ms) ease-out both; }
@keyframes cd-flash { 0%, 25% { opacity: 0; } 28% { opacity: 0.95; } 42%, 100% { opacity: 0; } }
.cd-shard { position: absolute; left: 50%; top: 50%; z-index: 4; clip-path: polygon(50% 0, 100% 100%, 0 100%); background: linear-gradient(160deg, #fff, #7DD3FC 55%, #38BDF8); opacity: 0;
  animation: cd-shard calc(var(--en-ms) * 0.34) cubic-bezier(0.15, 0.7, 0.3, 1) calc(var(--en-ms) * 0.27) both; }
.cd-shard.pink { background: linear-gradient(160deg, #fff, #F9A8D4 55%, #F472B6); }
@keyframes cd-shard { 0% { transform: translate(0, 0) rotate(0deg) scale(0.4); opacity: 0; } 10% { opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) rotate(var(--rot)) scale(1); opacity: 0; } }
.cd-dust { position: absolute; bottom: -3vh; z-index: 3; background: #fff; clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%); filter: drop-shadow(0 0 6px #7DD3FC); animation: cd-rise var(--dur) ease-out var(--delay) both; }
@keyframes cd-rise { 0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate3d(var(--dx), -80vh, 0) rotate(160deg); opacity: 0; } }
`,
  },
})
