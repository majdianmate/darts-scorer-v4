import { useMemo, type CSSProperties } from 'react'
import { Crown } from 'lucide-react'
import { Backdrop, Dim, Stamp } from '../../components/victory/victory-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'
import { rand } from '../../lib/rand'

/** Arany fény, forgó sugarak és lebegő aranypor. */
function Layers() {
  const dust = useMemo(() => Array.from({ length: 38 }, () => ({ left: rand(0, 100), size: rand(3, 8), delay: rand(0, 1.6), dur: rand(1.6, 2.6), dx: rand(-8, 8) })), [])
  return (
    <>
      <span aria-hidden className="vf-rays" />
      <span aria-hidden className="vf-glow" />
      {dust.map((d, i) => (
        <span key={i} aria-hidden className="vf-dust" style={{ left: `${d.left}%`, width: d.size, height: d.size, '--dur': `${d.dur}s`, '--delay': `${d.delay}s`, '--dx': `${d.dx}vw` } as CSSProperties} />
      ))}
    </>
  )
}

/** A bélyeg fölé lehulló korona. */
function Head() {
  return <Crown className="vf-crown" style={{ width: 'clamp(54px, 14vmin, 120px)', height: 'clamp(54px, 14vmin, 120px)' }} strokeWidth={2.5} fill="currentColor" />
}

function Scene({ title, subtitle, reduced }: SceneProps) {
  return (
    <>
      <Dim />
      {!reduced && <Backdrop><Layers /></Backdrop>}
      <Stamp title={title} subtitle={subtitle} head={!reduced && <Head />} />
    </>
  )
}

export default defineItem('victoryFx', {
  id: 'golden-hour',
  name: 'Golden Hour',
  rarity: 'LEGENDARY',
  price: 2700,
  description: 'Golden rays, drifting gold dust and a crown dropping onto your win.',
  art: { color: '#FBBF24', label: 'WINNER' },
  fx: {
    delay: 700,
    stamp: '#F59E0B',
    rootClass: 'vf-gold',
    Scene,
    css: `
.vf-gold .vf-stamp { background: linear-gradient(135deg, #F59E0B, #FDE68A 48%, #F59E0B); color: #1F2937; }
.vf-gold .vf-stamp::after { content: ''; position: absolute; inset: 0 auto 0 0; width: 40%; background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.6), transparent); animation: vf-sheen 1.4s ease-in-out 1.1s 2 both; }
@keyframes vf-sheen { from { transform: translateX(-130%) skewX(-20deg); } to { transform: translateX(330%) skewX(-20deg); } }
.vf-glow { position: absolute; width: 110vmin; height: 110vmin; border-radius: 50%; background: radial-gradient(circle, rgb(255 226 140 / 0.95), rgb(245 158 11 / 0.45) 38%, transparent 70%); animation: vf-glow var(--vf-ms) ease-out both; }
@keyframes vf-glow { 0% { transform: scale(0.1); opacity: 0; } 25% { opacity: 1; } 60% { transform: scale(1.1); opacity: 0.9; } 100% { transform: scale(1.5); opacity: 0; } }
.vf-rays { position: absolute; width: 150vmax; height: 150vmax; border-radius: 50%; background: repeating-conic-gradient(from 0deg, rgb(253 230 138 / 0.4) 0 7.5deg, transparent 7.5deg 15deg);
  -webkit-mask-image: radial-gradient(circle, #000 0, transparent 55%); mask-image: radial-gradient(circle, #000 0, transparent 55%); animation: vf-rays var(--vf-ms) linear both; }
@keyframes vf-rays { 0% { transform: rotate(0deg) scale(0.6); opacity: 0; } 20% { opacity: 1; } 100% { transform: rotate(50deg) scale(1); opacity: 0.2; } }
.vf-dust { position: absolute; bottom: -3vh; border-radius: 50%; background: #FDE68A; box-shadow: 0 0 8px 2px rgb(253 230 138 / 0.8); animation: vf-gold-dust var(--dur) ease-out var(--delay) both; }
@keyframes vf-gold-dust { 0% { transform: translate3d(0, 0, 0); opacity: 0; } 15% { opacity: 1; } 100% { transform: translate3d(var(--dx), -70vh, 0); opacity: 0; } }
.vf-crown { position: relative; z-index: 4; margin-bottom: -10px; color: #FDE68A; filter: drop-shadow(0 4px 0 #0B1220); animation: vf-drop var(--vf-ms) cubic-bezier(0.3, 1.4, 0.5, 1) 900ms both; }
@keyframes vf-drop { 0% { transform: translateY(-60vh) rotate(-30deg); opacity: 0; } 8% { opacity: 1; } 14% { transform: translateY(0) rotate(-6deg); } 18% { transform: translateY(-14px) rotate(-6deg); } 22%, 100% { transform: translateY(0) rotate(-6deg); opacity: 1; } }
`,
  },
  order: 3,
})
