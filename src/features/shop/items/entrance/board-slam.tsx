import { Dim, Plate } from '../../components/entrance/entrance-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'

/** Tábla-gyűrűk zoomolnak be, lökéshullám; a név lecsapódik és megrázza a képernyőt. */
function Layers() {
  return (
    <>
      <span aria-hidden className="bs-rings" />
      <span aria-hidden className="bs-shock" />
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
  id: 'board-slam',
  name: 'Board Slam',
  rarity: 'RARE',
  price: 400,
  description: 'Dartboard rings zoom in, your name slams down and the screen shakes.',
  art: { color: '#14B8A6', label: 'ENTERS' },
  fx: {
    Scene,
    css: `
.en-fx-board-slam { --en-dim: rgb(3 16 18 / 0.88); --en-plate-bg: linear-gradient(135deg, #0F766E, #14B8A6 55%, #0F766E); --en-plate-fg: #F0FDFA; --en-edge: #021615; --en-glow: rgb(20 184 166 / 0.5); }
.en-fx-board-slam .en-plate { animation-name: bs-slam; animation-timing-function: linear; }
.en-fx-board-slam .en-stage { animation: en-out var(--en-ms) linear both, bs-shake var(--en-ms) linear both; }
@keyframes bs-slam {
  0%, 30% { transform: translateY(-85vh) scale(1.35); opacity: 0; }
  32% { opacity: 1; }
  44% { transform: translateY(0) scale(1); }
  48% { transform: translateY(-3vh) scale(1.02); }
  53%, 100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes bs-shake { 0%, 43% { transform: translate(0, 0); } 45% { transform: translate(-10px, 7px); } 47% { transform: translate(9px, -6px); } 49% { transform: translate(-6px, 4px); } 51% { transform: translate(4px, -3px); } 53%, 100% { transform: translate(0, 0); } }
.bs-rings { position: absolute; left: 50%; top: 50%; z-index: 2; width: 130vmin; height: 130vmin; margin: -65vmin 0 0 -65vmin; border-radius: 50%; opacity: 0;
  background: repeating-radial-gradient(circle, #EF4444 0 4%, #0F172A 4% 10%, #14B8A6 10% 16%, #F8FAFC 16% 22%);
  animation: bs-rings var(--en-ms) cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes bs-rings { 0% { opacity: 0; transform: scale(2.6) rotate(0); } 20% { opacity: 0.4; } 44% { opacity: 0.4; transform: scale(1) rotate(25deg); } 90% { opacity: 0.25; transform: scale(1.05) rotate(30deg); } 100% { opacity: 0; transform: scale(1.1) rotate(32deg); } }
.bs-shock { position: absolute; left: 50%; top: 50%; z-index: 4; width: 40vmin; height: 40vmin; margin: -20vmin 0 0 -20vmin; border-radius: 50%; border: 8px solid #5EEAD4; opacity: 0;
  animation: bs-shock var(--en-ms) ease-out both; }
@keyframes bs-shock { 0%, 43% { opacity: 0; transform: scale(0.2); } 45% { opacity: 1; transform: scale(0.3); } 75%, 100% { opacity: 0; transform: scale(3); } }
`,
  },
  order: 1,
})
