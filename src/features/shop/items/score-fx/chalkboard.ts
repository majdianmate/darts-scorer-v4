import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'chalkboard',
  name: 'Chalkboard',
  rarity: 'COMMON',
  price: 130,
  description: 'Chalked on the board, with a little dust falling.',
  art: { color: '#F8FAFC', accent: '#CBD5E1', variant: 'chalk' },
  fx: {
    cfg: { ms: 1800, dim: 0.5, particles: 'dust', count: 36 },
    css: `
.sd-num[data-v='chalk'] { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; -webkit-text-stroke: 0; text-shadow: 0 0 0.02em #fff, 0.03em 0.03em 0 rgb(255 255 255 / 0.3); letter-spacing: 0.04em; animation: sd-chalk var(--ms) ease-out forwards; }
@keyframes sd-chalk { 0% { transform: rotate(-6deg) scale(0.8); opacity: 0; } 20% { transform: rotate(-3deg) scale(1.04); opacity: 1; } 30% { transform: rotate(-3deg) scale(1); } 80% { opacity: 1; } 100% { transform: rotate(-3deg) scale(1); opacity: 0; } }
`,
  },
  order: 1,
})
