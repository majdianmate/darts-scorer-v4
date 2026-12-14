import type { ItemType } from './kinds'
import type { ItemRow } from './kinds/define-kind'
import type { EntranceFxSpec, ScoreFxSpec, VictoryFxSpec } from './item-fx'
import type { ShopItem } from './types'

/** Az egyedi megvalósítású típusok kötelező `fx` mezője; a többi típusnál nincs. */
interface FxOf {
  victoryFx: VictoryFxSpec
  entrance: EntranceFxSpec
  scoreFx: ScoreFxSpec
}

export type ItemInput<T extends ItemType> = Omit<ItemRow, 'fx'> & (T extends keyof FxOf ? { fx: FxOf[T] } : { fx?: undefined })

/**
 * EGY TÉTEL = EGY FÁJL: `items/<típus>/<id>.ts(x)`, a default exportja `defineItem('<típus>', { … })`.
 * A katalógus (`lib/items.ts`) a mappát magától begyűjti, ezért új tételnél sehova máshova nem kell nyúlni.
 * A közös változatot használó típusok (keret, címke, téma …) tétele csak adat; az egyedi megvalósításúaké (victory, belépő, pontszám-kijelzés)
 * a komponensét és a CSS-ét is tartalmazza (`fx`).
 * Az `order` csak a régi tételeken van (a "Newest" rendezéshez): az új tétel nélküle a legújabb.
 */
export const defineItem = <T extends ItemType>(type: T, row: ItemInput<T>): ShopItem => ({ ...row, type }) as ShopItem
