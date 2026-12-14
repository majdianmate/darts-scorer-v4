import { defineItem } from '../../lib/define-item'

export default defineItem('boost', {
  id: 'xp-boost',
  name: 'XP Boost',
  rarity: 'RARE',
  price: 250,
  stackable: true,
  description: 'Activate it to earn 50% more pass XP from your matches for 2 hours. Activating another one adds 2 more hours.',
  art: { color: '#F59E0B' },
  order: 0,
})
