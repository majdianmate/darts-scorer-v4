import { boost } from './boost'
import { entrance } from './entrance'
import { flight } from './flight'
import { frame } from './frame'
import { scoreFx } from './score-fx'
import { shield } from './shield'
import { tag } from './tag'
import { theme } from './theme'
import { throwSound } from './throw-sound'
import { victoryFx } from './victory-fx'

/** A TÍPUSOK LISTÁJA: a sorrend a shop és az inventory kategória-sorrendje. Új típus = új fájl + egy sor ide. */
export const KINDS = [frame, tag, flight, scoreFx, victoryFx, entrance, throwSound, theme, shield, boost] as const

export type Kind = (typeof KINDS)[number]
/** Minden tételtípus (a KINDS-ből levezetve). */
export type ItemType = Kind['type']
/** A felvehető típusok (a `users.equipped` kulcsai). */
export type Slot = Extract<Kind, { equippable: true }>['type']

export const ITEM_TYPES: readonly ItemType[] = KINDS.map((k) => k.type)
export const SLOTS = KINDS.filter((k) => k.equippable).map((k) => k.type) as unknown as readonly [Slot, ...Slot[]]

const byType = new Map<string, Kind>(KINDS.map((k) => [k.type, k]))
export const kindOf = (type: ItemType): Kind => byType.get(type) as Kind