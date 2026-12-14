import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'neon-sign',
  name: 'Neon Sign',
  rarity: 'RARE',
  price: 450,
  description: 'A flickering neon sign above the oche.',
  art: { color: '#22D3EE', accent: '#F472B6', variant: 'neon' },
  fx: {
    cfg: { ms: 2000, dim: 0.72 },
    css: `
.sd-num[data-v='neon'] { color: #fff; -webkit-text-stroke: 0; text-shadow: 0 0 0.06em #fff, 0 0 0.16em var(--c), 0 0 0.32em var(--c), 0 0 0.6em var(--a); animation: sd-neon var(--ms) linear forwards; }
@keyframes sd-neon { 0% { opacity: 0; transform: scale(0.9); } 6% { opacity: 1; } 9% { opacity: 0.2; } 12% { opacity: 1; transform: scale(1); } 17% { opacity: 0.3; } 20% { opacity: 1; } 78% { opacity: 1; } 84% { opacity: 0.5; } 88% { opacity: 1; } 100% { opacity: 0; } }
`,
  },
  order: 3,
})
