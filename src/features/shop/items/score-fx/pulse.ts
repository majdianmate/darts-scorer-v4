import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'pulse',
  name: 'Pulse',
  rarity: 'COMMON',
  price: 140,
  description: 'The score beats like a heart, with rings rippling out.',
  art: { color: '#2DD4BF', accent: '#99F6E4', variant: 'pulse' },
  fx: {
    cfg: { ms: 1800, dim: 0.45, particles: 'rings', count: 4 },
    css: `
.sd-num[data-v='pulse'] { text-shadow: 0 0 0.25em var(--c), 0.05em 0.05em 0 #1F2937; animation: sd-pulse var(--ms) ease-out forwards; }
@keyframes sd-pulse { 0% { transform: scale(0.4); opacity: 0; } 12% { transform: scale(1.1); opacity: 1; } 24% { transform: scale(0.96); } 36% { transform: scale(1.08); } 48% { transform: scale(0.98); } 60% { transform: scale(1.04); } 80% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.04); opacity: 0; } }
`,
  },
  order: 0,
})
