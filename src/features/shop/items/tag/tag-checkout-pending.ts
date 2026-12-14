import { defineItem } from '../../lib/define-item'

export default defineItem('tag', {
  id: 'tag-checkout-pending',
  name: 'Checkout Pending',
  rarity: 'RARE',
  price: 380,
  art: { color: '#60A5FA', label: 'CHECKOUT PENDING', variant: 'ribbon' },
  order: 32,
})
