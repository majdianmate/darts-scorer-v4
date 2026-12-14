import { describe, expect, it } from 'vitest'
import { ITEMS, SHOP_ITEMS, BUNDLES } from './lib/items'
import { getItem, bundleItems, bundlePrice, bundleFullPrice, BUNDLE_PRICE_PERCENT } from './lib/catalog'
import { RARITIES } from './lib/types'

describe('kozmetikum katalógus', () => {
  it('az itemek azonosítói egyediek', () => {
    const ids = ITEMS.map((i) => i.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('minden item érvényes ritkaságú, nem negatív árú, és megtalálható az azonosítójával', () => {
    for (const i of ITEMS) {
      expect(RARITIES).toContain(i.rarity)
      expect(i.price).toBeGreaterThanOrEqual(0)
      expect(getItem(i.id)).toBe(i)
    }
  })

  it('a pass-exkluzív itemek nincsenek a shop listában', () => {
    for (const i of SHOP_ITEMS) expect(i.passOnly).toBeFalsy()
  })

  it('a bundle-ök tételei léteznek, és az ár a teljes ár megadott százaléka', () => {
    for (const b of BUNDLES) {
      expect(bundleItems(b)).toHaveLength(b.itemIds.length)
      expect(bundlePrice(b)).toBe(Math.round((bundleFullPrice(b) * BUNDLE_PRICE_PERCENT) / 100))
    }
  })
})