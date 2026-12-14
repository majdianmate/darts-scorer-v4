import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'solar-flare',
  name: 'Solar Flare',
  rarity: 'LEGENDARY',
  price: 2600,
  description: 'A golden sun bursts behind your score, sparks flying.',
  art: { color: '#F59E0B', accent: '#FDE68A', variant: 'solar' },
  fx: {
    cfg: { ms: 2100, dim: 0.55, particles: 'rays', count: 1 },
    css: `
.sd-num[data-v='solar'] { color: transparent; background: linear-gradient(180deg, #fff7d6, var(--c) 55%, #b45309); -webkit-background-clip: text; background-clip: text; -webkit-text-stroke: 0; text-shadow: none; filter: drop-shadow(0 0 0.12em var(--c)) drop-shadow(0.05em 0.06em 0 #1F2937); animation: sd-pop var(--ms) ease-out forwards; }
`,
  },
  order: 9,
})
