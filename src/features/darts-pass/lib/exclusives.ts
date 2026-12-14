import { getItem } from '#/features/shop/lib/catalog'
import type { ShopItem } from '#/features/shop/lib/types'
import { passDef, type PassId } from './passes'
import { TRACKS, type Track } from './types'

/** Egy exkluzív jutalom: csak ebből a passból szerezhető tétel (vagy a helyfoglalója, ha még készül). */
export interface Exclusive {
  track: Track
  level: number
  /** A shop tétel (`passOnly`). Hiányzik, ha még csak helyfoglaló. */
  item?: ShopItem
  /** Helyfoglaló: a még nem létező Mythic tétel neve és típusa. */
  soon?: { label: string; type: string }
}

/**
 * A pass EXKLUZÍV jutalmai szint szerint: a `passOnly` tételek (ezeket a shopban nem lehet megvenni) és a Mythic helyfoglalók.
 * A passok listája ezeket mutatja a kártyán; új pass exkluzívjai a jutalom-táblából magától jönnek.
 */
export function exclusiveRewards(passId: PassId): Exclusive[] {
  const def = passDef(passId)
  const out: Exclusive[] = []
  for (const track of TRACKS) {
    for (const [lv, r] of Object.entries(def.rewards[track])) {
      const level = Number(lv)
      if (r.kind === 'item') {
        const item = getItem(r.itemId)
        if (item?.passOnly) out.push({ track, level, item })
      } else if (r.kind === 'soon' && r.mythic) {
        out.push({ track, level, soon: { label: r.label, type: r.type } })
      }
    }
  }
  return out.sort((a, b) => a.level - b.level || TRACKS.indexOf(a.track) - TRACKS.indexOf(b.track))
}