import type { PassDef } from './types'

export * from './types'

/** A `lib/passes/` mappa fájljai (egy pass = egy fájl, a default exportjuk a `definePass(...)`). Új pass = új fájl ott, ide nem kell nyúlni. A `rewards/` almappa nem számít bele. */
const modules = import.meta.glob<{ default: PassDef }>('./passes/*.ts', { eager: true })

/** A pass azonosítója (a `pass_id` oszlopokban és az URL-ben); a regiszterben szereplő `id`-k egyike. */
export type PassId = string

const list = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))

/**
 * A PASSEK REGISZTERE: a `passes/` fájljai egy listába szedve (sorrend: `order`, utána az azonosító). Minden passnak saját XP-állása (`pass_progress`),
 * szintjei, jutalmai és prémiuma van. ÚJ PASS = egy új fájl a `lib/passes/` mappában (+ a jutalmai a `lib/passes/rewards/` alatt és az új tételek a shop `items/` mappájában).
 */
export const PASSES: Record<PassId, PassDef> = Object.fromEntries(list.map((p) => [p.id, p]))

export const PASS_IDS = list.map((p) => p.id) as [PassId, ...PassId[]]
export const isPassId = (v: string): v is PassId => Object.hasOwn(PASSES, v)
export const passDef = (id: PassId): PassDef => PASSES[id]!
/** Van-e a passnak prémium sávja? (`premiumPrice: null` = nincs.) */
export const hasPremium = (id: PassId): boolean => PASSES[id]!.premiumPrice !== null

/** Ha a kozmetikum már megvan, a tétel árának ennyi százaléka jár Wolframban helyette. */
export const DUPLICATE_REFUND_PERCENT = 50