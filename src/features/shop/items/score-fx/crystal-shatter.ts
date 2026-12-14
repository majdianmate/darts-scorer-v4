import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'crystal-shatter',
  name: 'Crystal Shatter',
  rarity: 'MYTHIC',
  price: 6000,
  passOnly: true,
  description: 'The score drops in like glass, flashes baby blue and pink and sheds falling crystal flakes.',
  art: { color: '#7DD3FC', accent: '#F9A8D4', variant: 'crystal' },
  fx: {
    cfg: { ms: 2300, dim: 0.62, particles: 'snow', count: 70, flash: true },
    css: `
.sd-num[data-v='crystal'] { color: #F0FAFF; -webkit-text-stroke: 0.04em #1E3A8A; text-shadow: 0 0 0.1em var(--c), 0 0 0.3em var(--a), 0.05em 0.05em 0 #1E3A8A; animation: sd-crystal var(--ms) ease-out forwards; }
@keyframes sd-crystal {
  0% { transform: scale(2.2) rotate(-6deg); opacity: 0; }
  12% { transform: scale(0.94) rotate(2deg); opacity: 1; }
  18% { transform: scale(1.05) rotate(-1deg); }
  26% { transform: scale(1) rotate(0deg); }
  38% { text-shadow: 0 0 0.1em var(--a), 0 0 0.34em var(--c), 0.05em 0.05em 0 #1E3A8A; }
  54% { transform: scale(1.04); text-shadow: 0 0 0.1em var(--c), 0 0 0.34em var(--a), 0.05em 0.05em 0 #1E3A8A; }
  70% { transform: scale(1); text-shadow: 0 0 0.1em var(--a), 0 0 0.34em var(--c), 0.05em 0.05em 0 #1E3A8A; }
  84% { opacity: 1; }
  100% { transform: scale(1.04); opacity: 0; }
}
`,
  },
})
