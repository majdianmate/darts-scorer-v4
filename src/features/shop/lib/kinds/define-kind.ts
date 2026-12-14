import type { ItemFx } from '../item-fx'
import type { ItemArt, Rarity } from '../types'

/** Egy tétel adata (az `items/<típus>/<id>.ts` fájlban, a `defineItem` hívásban). A `type`-ot a `defineItem` adja hozzá, ezért itt nincs. */
export interface ItemRow {
  id: string
  name: string
  rarity: Rarity
  /** Wolframban. */
  price: number
  description?: string
  /** Csak passból szerezhető: a shop nem listázza, és nem vehető meg (a készletben, az inventoryban és a felvételnél normál tétel). */
  passOnly?: boolean
  /** Többször megvehető (a darabszám nő), pl. ELO-pajzs. */
  stackable?: boolean
  art: ItemArt
  /** Csak a régi tételeken: a sorszám a "Newest" rendezéshez. Az új tétel nélküle a legújabb. */
  order?: number
  /** Egyedi megvalósítású típusnál (victory, belépő, pontszám-kijelzés): a komponens és a saját CSS (lásd `lib/item-fx.ts`). */
  fx?: ItemFx
}

/**
 * EGY TÉTELTÍPUS LEÍRÓJA (nincs benne React, nincsenek benne a tételek). Új típus felvétele:
 *  1. új fájl a `lib/kinds/` alatt (másold a legkisebbet, pl. `shield.ts`),
 *  2. felvenni a `kinds/index.ts` `KINDS` listájába (a lista sorrendje a shop sorrendje),
 *  3. a megjelenése: `components/kinds/<típus>.tsx` + felvenni a `components/kinds/index.ts`-be
 *     (a TypeScript szól, ha az egyik hiányzik),
 *  4. ha felvehető: SQL `shop_equip` slot-listája (a `public.users.equipped` kulcsa a típus neve),
 *  5. a tételek: `items/<típus>/<id>.ts` (lásd `lib/define-item.ts`).
 * Új tétel = egy új fájl az `items/<típus>/` alatt.
 */
export interface KindDef<T extends string, E extends boolean> {
  /** Azonosító; felvehető típusnál ez a slot neve is (`users.equipped` kulcs). */
  type: T
  /** Többes szám: szűrő és kategória-fejléc (Avatar frames). */
  label: string
  /** Egyes szám: slot-felirat az inventoryban, leíró szöveg (Frame). */
  singular: string
  /** Felvehető (van slotja)? Fogyóeszköznél (pl. pajzs) `false`. Alapértelmezés: igen. */
  equippable: E
  /** Egy sor ellenőrzése (a teszt minden tételre lefuttatja): hibaüzenet, vagy semmi, ha rendben van. */
  check?: (row: ItemRow) => string | undefined
}

export type KindInput<T extends string, E extends boolean> = Omit<KindDef<T, E>, 'equippable'> & { equippable?: E }

export function defineKind<const T extends string, const E extends boolean = true>(def: KindInput<T, E>): KindDef<T, E> {
  return { ...def, equippable: (def.equippable ?? true) as E }
}
