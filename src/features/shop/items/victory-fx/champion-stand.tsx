import { Trophy } from 'lucide-react'
import { Backdrop, Dim, Stamp } from '../../components/victory/victory-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'

/** Reflektorok és egy dobogó, a győztes a tetején. */
function Layers() {
  return (
    <>
      <span aria-hidden className="vf-beam l" />
      <span aria-hidden className="vf-beam r" />
      <div aria-hidden className="vf-podium">
        <span className="vf-step s2">2</span>
        <span className="vf-step s1">
          <Trophy className="vf-trophy" style={{ width: 'clamp(48px, 13vmin, 110px)', height: 'clamp(48px, 13vmin, 110px)' }} strokeWidth={2.5} fill="currentColor" />1
        </span>
        <span className="vf-step s3">3</span>
      </div>
    </>
  )
}

function Scene({ title, subtitle, reduced }: SceneProps) {
  return (
    <>
      <Dim />
      {!reduced && <Backdrop><Layers /></Backdrop>}
      <Stamp title={title} subtitle={subtitle} lift />
    </>
  )
}

export default defineItem('victoryFx', {
  id: 'champion-stand',
  name: 'Champion Stand',
  rarity: 'RARE',
  price: 400,
  description: 'Spotlights and a podium, with you on top.',
  art: { color: '#14B8A6', label: 'WINNER' },
  fx: {
    delay: 900,
    Scene,
    css: `
.vf-up { transform: translateY(-17vh); }
.vf-beam { position: absolute; top: -8vh; width: 46vw; height: 118vh; transform-origin: 50% 0; background: linear-gradient(to bottom, rgb(255 255 255 / 0.4), transparent 78%); clip-path: polygon(46% 0, 54% 0, 100% 100%, 0 100%); opacity: 0; animation: vf-beam var(--vf-ms) ease-in-out both; }
.vf-beam.l { left: 2vw; --a: 16deg; }
.vf-beam.r { right: 2vw; --a: -16deg; }
@keyframes vf-beam { 0% { opacity: 0; transform: rotate(calc(var(--a) * 2.2)); } 20% { opacity: 1; transform: rotate(var(--a)); } 55% { transform: rotate(calc(var(--a) * 0.55)); } 100% { opacity: 1; transform: rotate(var(--a)); } }
.vf-podium { position: absolute; bottom: 0; left: 50%; display: flex; align-items: flex-end; gap: 0; transform: translateX(-50%); }
.vf-step { display: grid; place-items: start center; width: clamp(80px, 22vmin, 190px); padding-top: 8px; border: 4px solid #0B1220; border-bottom: 0; font: 900 clamp(24px, 6vmin, 56px) ui-sans-serif, system-ui, sans-serif; color: #0B1220; animation: vf-rise 700ms cubic-bezier(0.2, 1.1, 0.4, 1) var(--d) both; }
.vf-step.s1 { height: clamp(120px, 34vmin, 300px); background: var(--vf-c); --d: 500ms; z-index: 2; }
.vf-step.s2 { height: clamp(80px, 22vmin, 200px); background: #CBD5E1; --d: 700ms; }
.vf-step.s3 { height: clamp(56px, 15vmin, 140px); background: #D6A36A; --d: 850ms; }
@keyframes vf-rise { from { transform: translateY(105%); } to { transform: translateY(0); } }
.vf-step.s1 { position: relative; }
.vf-trophy { position: absolute; bottom: 100%; left: 50%; margin-bottom: 6px; transform: translateX(-50%); color: #FDE68A; filter: drop-shadow(0 3px 0 #0B1220); animation: vf-bob 1.1s ease-in-out 1.4s infinite alternate both; }
@keyframes vf-bob { from { transform: translateX(-50%) translateY(0); } to { transform: translateX(-50%) translateY(-10px); } }
`,
  },
  order: 1,
})
