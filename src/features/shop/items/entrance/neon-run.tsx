import { Dim, Plate } from '../../components/entrance/entrance-parts'
import { defineItem } from '../../lib/define-item'
import type { SceneProps } from '../../lib/item-fx'

/** Két neoncsík söpör végig a képernyőn, a név pedig villogva kapcsol be. */
function Layers() {
  return (
    <>
      <span aria-hidden className="nr-scan" />
      <span aria-hidden className="nr-line a" />
      <span aria-hidden className="nr-line b" />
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
  id: 'neon-run',
  name: 'Neon Run',
  rarity: 'EPIC',
  price: 1200,
  description: 'Neon lines sweep across the screen and your name flickers on like a sign.',
  art: { color: '#A855F7', label: 'ENTERS' },
  fx: {
    Scene,
    css: `
.en-fx-neon-run { --en-dim: rgb(8 2 20 / 0.9); --en-plate-bg: #12062B; --en-plate-fg: #F5D0FE; --en-edge: #22D3EE; --en-glow: rgb(168 85 247 / 0.75); }
.en-fx-neon-run .en-plate { animation-name: nr-flicker; animation-timing-function: linear; box-shadow: 0 0 14px #22D3EE, 0 0 46px #A855F7, inset 0 0 22px rgb(168 85 247 / 0.45); }
.en-fx-neon-run .en-title { text-shadow: 0 0 10px #E879F9, 0 0 28px #A855F7; }
@keyframes nr-flicker { 0%, 34% { opacity: 0; } 36% { opacity: 1; } 39% { opacity: 0.15; } 42% { opacity: 1; } 45% { opacity: 0.35; } 48%, 100% { opacity: 1; } }
.nr-scan { position: absolute; inset: 0; z-index: 2; opacity: 0; background: repeating-linear-gradient(0deg, rgb(255 255 255 / 0.05) 0 2px, transparent 2px 5px); animation: nr-scan var(--en-ms) ease both; }
@keyframes nr-scan { 0%, 6% { opacity: 0; } 20%, 88% { opacity: 1; } 100% { opacity: 0; } }
.nr-line { position: absolute; left: 0; right: 0; height: 6px; z-index: 3; border-radius: 3px; opacity: 0;
  background: #22D3EE; box-shadow: 0 0 10px 2px #22D3EE, 0 0 34px 6px rgb(34 211 238 / 0.6); }
.nr-line.a { top: 33%; transform-origin: 0 50%; animation: nr-line var(--en-ms) cubic-bezier(0.7, 0, 0.2, 1) both; }
.nr-line.b { top: 67%; transform-origin: 100% 50%; background: #E879F9; box-shadow: 0 0 10px 2px #E879F9, 0 0 34px 6px rgb(232 121 249 / 0.6); animation: nr-line var(--en-ms) cubic-bezier(0.7, 0, 0.2, 1) 0.08s both; }
@keyframes nr-line { 0% { opacity: 0; transform: scaleX(0); } 6% { opacity: 1; transform: scaleX(0); } 30% { opacity: 1; transform: scaleX(1); } 88% { opacity: 0.9; transform: scaleX(1); } 100% { opacity: 0; transform: scaleX(1); } }
`,
  },
  order: 2,
})
