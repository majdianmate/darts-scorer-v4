import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'glitch-score',
  name: 'Glitch Score',
  rarity: 'EPIC',
  price: 1100,
  description: 'The score tears and splits like a broken screen.',
  art: { color: '#2DD4BF', accent: '#F43F5E', variant: 'glitch' },
  fx: {
    cfg: { ms: 1700, dim: 0.6 },
    css: `
.sd-num[data-v='glitch'] { color: #fff; -webkit-text-stroke: 0; text-shadow: 0.05em 0 var(--c), -0.05em 0 var(--a); animation: sd-glitch var(--ms) steps(1) forwards; }
@keyframes sd-glitch { 0% { opacity: 0; transform: none; } 6% { opacity: 1; transform: translate(0.04em, 0) skewX(10deg); } 12% { transform: translate(-0.05em, 0.02em) skewX(-8deg); } 18% { transform: none; } 30% { transform: translate(0.03em, -0.02em); } 34% { transform: none; } 60% { transform: translate(-0.04em, 0) skewX(6deg); } 64% { transform: none; } 90% { opacity: 1; } 100% { opacity: 0; } }
`,
  },
  order: 7,
})
