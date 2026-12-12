/** Ritkaság: a megjelenést és az árszintet adja (Common 100–200 W, Rare 300–600, Epic 800–1500, Legendary 2500+). */
export const RARITIES = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'] as const
export type Rarity = (typeof RARITIES)[number]

/** A felvehető slotok (a `users.equipped` kulcsai; az SQL `shop_equip` ugyanezt a listát ismeri). */
export const SLOTS = ['frame', 'tag', 'flight', 'scoreFx', 'victoryFx', 'throwSound', 'theme'] as const
export type Slot = (typeof SLOTS)[number]

/** A tétel típusa. A `shield` fogyóeszköz, nincs slotja. */
export type ItemType = Slot | 'shield'

/** Az avatar-keret megjelenési módja (az `AvatarFrame` rajzolja). */
export const FRAME_VARIANTS = ['solid', 'double', 'dashed', 'checker', 'gradient', 'spin', 'glow', 'crown'] as const
export type FrameVariant = (typeof FRAME_VARIANTS)[number]

/** A címke megjelenési módja (a `UserTag` rajzolja). */
export const TAG_VARIANTS = ['plain', 'outline', 'gradient', 'shimmer'] as const
export type TagVariant = (typeof TAG_VARIANTS)[number]

/** A címke ikonjai (lucide, lásd `glyphs.ts`). */
export const GLYPH_KEYS = ['bullseye', 'flame', 'crown', 'star', 'bolt', 'trophy', 'heart', 'beer'] as const
export type GlyphKey = (typeof GLYPH_KEYS)[number]

/**
 * A tétel megjelenése. A kód rajzolja (SVG/CSS); a végleges kép vagy modell az `src`-be kerül
 * (pl. '/shop/flights/sky-slim.png'), a kód többi része nem változik.
 */
export interface ItemArt {
  color: string
  accent?: string
  label?: string
  src?: string
  /** Keretnél: FrameVariant; címkénél: TagVariant. */
  variant?: FrameVariant | TagVariant
  /** Címkénél: a felirat előtti ikon. */
  glyph?: GlyphKey
  /** Dobás-hangnál: a hangfájl útvonala a `public/` alatt (pl. '/sounds/throw/ding-pop.mp3'). */
  audio?: string
}

export interface ShopItem {
  id: string
  type: ItemType
  name: string
  rarity: Rarity
  /** Wolframban. */
  price: number
  description?: string
  /** Többször megvehető (a darabszám nő), pl. ELO-pajzs. */
  stackable?: boolean
  art: ItemArt
}

export interface Bundle {
  id: string
  name: string
  itemIds: string[]
}

/** A felvett tételek: slotonként egy item id. */
export type Equipped = Partial<Record<Slot, string>>
