import { defineItem } from '../../lib/define-item'

export default defineItem('scoreFx', {
  id: 'ember',
  name: 'Ember',
  rarity: 'EPIC',
  price: 900,
  description: 'A burning score with embers drifting up.',
  art: { color: '#F97316', accent: '#FACC15', variant: 'ember' },
  fx: {
    cfg: { ms: 2000, dim: 0.55, particles: 'embers', count: 44 },
    css: `
.sd-num[data-v='ember'] { color: transparent; background: linear-gradient(0deg, #dc2626, var(--c) 45%, var(--a)); -webkit-background-clip: text; background-clip: text; -webkit-text-stroke: 0; text-shadow: none; filter: drop-shadow(0 0 0.14em var(--c)) drop-shadow(0.04em 0.05em 0 #1F2937); animation: sd-pop var(--ms) ease-out forwards; }
`,
  },
  order: 6,
})
