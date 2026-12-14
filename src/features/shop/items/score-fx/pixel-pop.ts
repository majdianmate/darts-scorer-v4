import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'pixel-pop',
  name: 'Pixel Pop',
  rarity: 'COMMON',
  price: 160,
  description: 'Chunky arcade digits that pop in steps.',
  art: { color: '#84CC16', accent: '#FDE047', variant: 'pixel' },
  fx: {
    cfg: { ms: 1600, dim: 0.5, particles: 'sparks', count: 24 },
    css: `
.sd-num[data-v='pixel'] { font-family: ui-monospace, 'Courier New', monospace; -webkit-text-stroke: 0; text-shadow: 0.04em 0.04em 0 var(--a), 0.08em 0.08em 0 #1F2937, 0.12em 0.12em 0 #1F2937; animation: sd-pixel var(--ms) steps(8, end) forwards; }
@keyframes sd-pixel { 0% { transform: scale(0.25); opacity: 0; } 25% { transform: scale(1.15); opacity: 1; } 40% { transform: scale(1); } 80% { opacity: 1; } 100% { transform: scale(1); opacity: 0; } }
`,
  },
  order: 2,
})
