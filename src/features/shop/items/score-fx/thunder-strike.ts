import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'thunder-strike',
  name: 'Thunder Strike',
  rarity: 'LEGENDARY',
  price: 2800,
  description: 'Lightning flashes and the score strikes down.',
  art: { color: '#FDE047', accent: '#6366F1', variant: 'lightning' },
  fx: {
    cfg: { ms: 1700, dim: 0.6, particles: 'sparks', count: 20, flash: true },
    css: `
.sd-num[data-v='lightning'] { color: var(--c); -webkit-text-stroke: 0.04em #1e1b4b; text-shadow: 0 0 0.2em var(--a), 0.05em 0.05em 0 #1e1b4b; animation: sd-strike var(--ms) ease-out forwards; }
@keyframes sd-strike { 0% { transform: translateY(-40vh) scale(1.6); opacity: 0; } 14% { transform: translateY(0) scale(1); opacity: 1; } 18% { transform: translate(1vw, 0.4vh); } 22% { transform: translate(-1vw, -0.4vh); } 26% { transform: none; } 80% { opacity: 1; } 100% { opacity: 0; } }
`,
  },
  order: 10,
})
