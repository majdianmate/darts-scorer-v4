import { describe, expect, it } from 'vitest'
import { BUNDLES, ITEMS } from './items'
import { bundleFullPrice, bundlePrice, getItem, parseEquipped, slotOf } from './catalog'
import { paletteVars, readableOn, THEMES } from './themes'
import { VICTORY_FX_IDS } from './victory-fx'

describe('shop catalog', () => {
  it('az item id-k egyediek, az árak pozitívak', () => {
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length)
    expect(ITEMS.every((i) => i.price > 0)).toBe(true)
  })

  it('a bundle-ök tételei léteznek, és a bundle olcsóbb az egyesével vásárlásnál', () => {
    expect(new Set(BUNDLES.map((b) => b.id)).size).toBe(BUNDLES.length)
    for (const b of BUNDLES) {
      expect(b.itemIds.every((id) => getItem(id))).toBe(true)
      expect(bundlePrice(b)).toBeLessThan(bundleFullPrice(b))
    }
  })

  it('csak a shield halmozható, és annak nincs slotja', () => {
    expect(ITEMS.filter((i) => i.stackable).map((i) => i.type)).toEqual(['shield'])
    expect(slotOf('shield')).toBeNull()
    expect(slotOf('frame')).toBe('frame')
  })

  it('a parseEquipped eldobja az ismeretlen és a rossz slotú értéket', () => {
    expect(parseEquipped({ frame: 'steel-rim', tag: 'steel-rim', flight: 'nope', foo: 'pulse' })).toEqual({ frame: 'steel-rim' })
    expect(parseEquipped(null)).toEqual({})
    expect(parseEquipped([])).toEqual({})
  })
})

import { FRAME_VARIANTS, GLYPH_KEYS, TAG_VARIANTS } from './types'

describe('keretek és címkék', () => {
  it('minden keret és címke ismert változatot (és címke esetén ismert ikont) használ', () => {
    for (const i of ITEMS.filter((x) => x.type === 'frame')) expect(FRAME_VARIANTS).toContain(i.art.variant)
    for (const i of ITEMS.filter((x) => x.type === 'tag')) {
      expect(TAG_VARIANTS).toContain(i.art.variant)
      if (i.art.glyph) expect(GLYPH_KEYS).toContain(i.art.glyph)
    }
  })

  it('a gradient / spin / double / checker / crown keretnek van kiegészítő színe', () => {
    for (const i of ITEMS.filter((x) => x.type === 'frame' && ['gradient', 'spin', 'double', 'checker', 'crown'].includes(String(x.art.variant)))) {
      expect(i.art.accent).toBeTruthy()
    }
  })
})

describe('themes', () => {
  it('minden theme tételhez van paletta, érvényes színekkel', () => {
    for (const i of ITEMS.filter((x) => x.type === 'theme')) {
      const p = THEMES[i.id]
      expect(p, i.id).toBeDefined()
      for (const c of [p!.primary, p!.deep, p!.accent]) expect(c).toMatch(/^#[0-9A-F]{6}$/i)
    }
  })

  it('a paletta változói és az olvasható szövegszín', () => {
    const v = paletteVars(THEMES['red-velvet']!)
    expect(v['--turquoise']).toBe('#FB7185')
    expect(v['--dark-cyan']).toBe('#E11D48')
    expect(v['--orange']).toBe('#06B6D4')
    expect(readableOn('#FFFFFF')).toBe('#1F2937')
    expect(readableOn('#1E40AF')).toBe('#FFFFFF')
  })
})

describe('victory effects', () => {
  it('minden victoryFx tételhez van megvalósított effekt, és fordítva', () => {
    const items = ITEMS.filter((i) => i.type === 'victoryFx').map((i) => i.id).sort()
    expect(items).toEqual([...VICTORY_FX_IDS].sort())
  })
})
