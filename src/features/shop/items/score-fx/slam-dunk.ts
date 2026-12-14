import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'slam-dunk',
  name: 'Slam Dunk',
  rarity: 'RARE',
  price: 420,
  description: 'The score slams in from the side with speed lines.',
  art: { color: '#F97316', accent: '#FDBA74', variant: 'slam' },
  fx: {
    cfg: { ms: 1500, dim: 0.45, particles: 'lines', count: 14 },
    css: `
.sd-num[data-v='slam'] { font-style: italic; animation: sd-slam var(--ms) cubic-bezier(0.2, 1.2, 0.3, 1) forwards; }
@keyframes sd-slam { 0% { transform: translateX(-110vw) skewX(-18deg); opacity: 1; } 22% { transform: translateX(3vw) skewX(-8deg); } 30% { transform: translateX(0) skewX(0); } 34% { transform: translate(-1vw, 0.6vh); } 38% { transform: translate(0.8vw, -0.5vh); } 42% { transform: translate(0, 0); } 82% { transform: none; opacity: 1; } 100% { transform: translateX(8vw); opacity: 0; } }
`,
  },
  order: 4,
})
