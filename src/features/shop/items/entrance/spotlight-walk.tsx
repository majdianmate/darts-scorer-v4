import { Dim, Plate } from '../../components/entrance/entrance-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'

/** Egy fénykévé bevágódik a színpadra (balról a közép felé lendül), a padlón fénykör. */
function Layers() {
  return (
    <>
      <span aria-hidden className="sw-beam" />
      <span aria-hidden className="sw-floor" />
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
  id: 'spotlight-walk',
  name: 'Spotlight Walk',
  rarity: 'COMMON',
  price: 150,
  description: 'A spotlight swings onto the oche and your name walks in under it.',
  art: { color: '#FACC15', label: 'ENTERS' },
  fx: {
    Scene,
    css: `
.en-fx-spotlight-walk { --en-dim: rgb(6 8 14 / 0.88); --en-plate-bg: linear-gradient(135deg, #FDE047, #FACC15 55%, #EAB308); --en-plate-fg: #1F2937; --en-edge: #0B1220; --en-glow: rgb(250 204 21 / 0.5); }
.sw-beam { position: absolute; top: -6vh; left: 50%; width: min(80vw, 90vh); height: 112vh; margin-left: calc(min(80vw, 90vh) / -2); z-index: 2; opacity: 0; transform-origin: 50% 0;
  clip-path: polygon(44% 0, 56% 0, 100% 100%, 0 100%); background: linear-gradient(to bottom, rgb(255 250 220 / 0.6), rgb(250 204 21 / 0.2) 70%, transparent);
  animation: sw-sweep var(--en-ms) ease-out both; }
@keyframes sw-sweep { 0%, 6% { opacity: 0; transform: rotate(-34deg); } 22% { opacity: 1; transform: rotate(-34deg); } 52% { opacity: 1; transform: rotate(0); } 88% { opacity: 0.8; transform: rotate(0); } 100% { opacity: 0; transform: rotate(0); } }
.sw-floor { position: absolute; left: 50%; bottom: 8vh; width: 90vmin; height: 26vmin; margin-left: -45vmin; z-index: 2; border-radius: 50%; opacity: 0;
  background: radial-gradient(closest-side, rgb(250 204 21 / 0.65), rgb(161 98 7 / 0.3) 60%, transparent); animation: sw-pool var(--en-ms) ease-out both; }
@keyframes sw-pool { 0%, 40% { opacity: 0; transform: scale(0.3); } 60% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: scale(1.1); } }
`,
  },
  order: 0,
})
