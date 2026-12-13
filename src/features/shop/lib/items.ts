import { KINDS } from './kinds'
import { RARITIES, type Bundle, type ShopItem } from './types'

/**
 * A SHOP KATALÓGUSA: a `kinds/` alatti fájlok tételei egy listába szedve (típusonként a fájl sorrendjében). Új tételt a típusa
 * fájljába kell írni (egy sor), ide nem kell nyúlni. Az árat a szerver innen veszi (a kliens nem küldhet árat).
 */
export const ITEMS: ShopItem[] = KINDS.flatMap((k) =>
  k.items
    .map((row): ShopItem => ({ ...row, type: k.type }))
    // Típuson belül a legritkább elöl (Legendary → Epic → Rare → Common); az azonos ritkaságúak a fájl sorrendjében maradnak
    .sort((a, b) => RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity)),
)

/** Bundle-ök: a tételek összárának 80%-án (lásd `bundlePrice`). */
export const BUNDLES: Bundle[] = [
  { id: 'starter-kit', name: 'Starter Kit', itemIds: ['steel-rim', 'sponsored-by-mum', 'standard-black', 'pulse'] },
  { id: 'neon-nights', name: 'Neon Nights', itemIds: ['ultraviolet', 'the-power-ish', 'ember'] },
  { id: 'legend-pack', name: 'Legend Pack', itemIds: ['bullseye-crown', 'the-landlord', 'solar-flare', 'golden-hour'] },
]
