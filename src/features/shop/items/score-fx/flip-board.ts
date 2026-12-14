import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'flip-board',
  name: 'Flip Board',
  rarity: 'RARE',
  price: 480,
  description: 'A split-flap board flips to your score.',
  art: { color: '#FACC15', accent: '#FEF08A', variant: 'flip' },
  fx: {
    cfg: { ms: 1900, dim: 0.55 },
    css: `
.sd-num[data-v='flip'] { padding: 0.06em 0.22em; border-radius: 0.1em; background: linear-gradient(#1b2433 0 49%, #0b1220 50% 100%); -webkit-text-stroke: 0; text-shadow: none; border: 0.03em solid #0b1220; box-shadow: 0.05em 0.05em 0 #0b1220; transform-origin: 50% 50%; animation: sd-flip var(--ms) ease-out forwards; }
@keyframes sd-flip { 0% { transform: rotateX(-95deg); opacity: 0; } 22% { transform: rotateX(8deg); opacity: 1; } 32% { transform: rotateX(0); } 80% { transform: rotateX(0); opacity: 1; } 100% { transform: rotateX(90deg); opacity: 0; } }
`,
  },
  order: 5,
})
