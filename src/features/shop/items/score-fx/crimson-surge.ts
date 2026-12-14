import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'crimson-surge',
  name: 'Crimson Surge',
  rarity: 'MYTHIC',
  price: 6000,
  passOnly: true,
  description: 'The score crashes in with a red flash, beats like a heart and bleeds embers.',
  art: { color: '#E11D48', accent: '#FB7185', variant: 'crimson' },
  fx: {
    cfg: { ms: 2300, dim: 0.68, particles: 'embers', count: 56, flash: true },
    css: `
.sd-num[data-v='crimson'] { color: #fff1f2; -webkit-text-stroke: 0.04em #4c0519; text-shadow: 0 0 0.12em var(--c), 0 0 0.32em var(--c), 0.05em 0.05em 0 #4c0519; animation: sd-crimson var(--ms) ease-out forwards; }
@keyframes sd-crimson { 0% { transform: scale(2.4); opacity: 0; } 12% { transform: scale(0.96); opacity: 1; } 16% { transform: translate(0.8vw, 0.5vh); } 20% { transform: translate(-0.8vw, -0.4vh); } 24% { transform: scale(1); } 34% { transform: scale(1.07); } 42% { transform: scale(1); } 52% { transform: scale(1.05); } 60% { transform: scale(1); } 82% { opacity: 1; } 100% { transform: scale(1.04); opacity: 0; } }
`,
  },
  order: 11,
})
