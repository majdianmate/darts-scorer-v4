import type { FrameVariant } from './kinds/frame'
import type { ScoreVariant } from './kinds/score-fx'
import type { ItemRow } from './kinds/define-kind'
import type { GlyphKey, TagVariant } from './kinds/tag'
import type { ItemType, Slot } from './kinds'

/** Ritkaság: a megjelenést és az árszintet adja (Common 100–200 W, Rare 300–600, Epic 800–1500, Legendary 2500+). A Mythic csak passból szerezhető (`passOnly`). */
export const RARITIES = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'] as const
export type Rarity = (typeof RARITIES)[number]

// A típusok és a slotok a `kinds/` listájából jönnek (egy helyen vannak megadva); innen is elérhetők.
export { SLOTS } from './kinds'
export type { ItemType, Slot } from './kinds'
export { FRAME_VARIANTS } from './kinds/frame'
export type { FrameVariant } from './kinds/frame'
export { GLYPH_KEYS, TAG_VARIANTS } from './kinds/tag'
export type { GlyphKey, TagVariant } from './kinds/tag'
export { SCORE_VARIANTS } from './kinds/score-fx'
export type { ScoreVariant } from './kinds/score-fx'

/**
 * A tétel megjelenése. A kód rajzolja (SVG/CSS); a végleges kép vagy modell az `src`-be kerül
 * (pl. '/shop/flights/sky-slim.png'), a kód többi része nem változik.
 * ÚJ PROP: vedd fel ide opcionálisan, és olvasd ki abban a `components/kinds/<típus>.tsx`-ben, amelyik használja.
 */
export interface ItemArt {
  color: string
  accent?: string
  /** Témánál: a mély árnyalat (a `--dark-cyan`). */
  deep?: string
  /** Teljes témánál: a sötét alap (`--jet`: a dark mód háttere, a light mód szövege) és a világos alap (`--smoke`: a light mód háttere, a dark mód szövege). */
  jet?: string
  smoke?: string
  /** Teljes témánál: melyik módban látszik a legjobban (a bátrabb háttér ott van). */
  mode?: 'light' | 'dark'
  label?: string
  src?: string
  /** Keretnél: FrameVariant; címkénél: TagVariant; pontszám-kijelzésnél: ScoreVariant. */
  variant?: FrameVariant | TagVariant | ScoreVariant
  /** Címkénél: a felirat előtti ikon. */
  glyph?: GlyphKey
  /** Dobás-hangnál: a hangfájl útvonala a `public/` alatt (pl. '/sounds/throw/ding-pop.mp3'). */
  audio?: string
}

/** Egy tétel a katalógusban: a típusa a sor fájljából jön (lásd `items.ts`). */
export interface ShopItem extends ItemRow {
  type: ItemType
}

export interface Bundle {
  id: string
  name: string
  itemIds: string[]
}

/** A felvett tételek: slotonként egy item id. */
export type Equipped = Partial<Record<Slot, string>>