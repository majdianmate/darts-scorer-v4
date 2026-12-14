import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'frostbite',
  name: 'Frostbite',
  rarity: 'EPIC',
  price: 1000,
  description: 'An icy score with snow falling over the board.',
  art: { color: '#7DD3FC', accent: '#E0F2FE', variant: 'frost' },
  fx: {
    cfg: { ms: 2000, dim: 0.5, particles: 'snow', count: 50 },
    css: `
.sd-num[data-v='frost'] { color: #f0f9ff; -webkit-text-stroke: 0.04em #0c4a6e; text-shadow: 0 0 0.2em var(--c), 0.05em 0.05em 0 #0c4a6e; animation: sd-pop var(--ms) ease-out forwards; }
`,
  },
  order: 8,
})
