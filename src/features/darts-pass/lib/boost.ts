/**
 * AZ XP BOOST SZABÁLYAI (a tétel a shopban él: `shop/lib/kinds/boost.ts`). Aktiváláskor MINDEN passon érvényes a lejáratig;
 * a meccs végi XP-ből (a napi bónuszból is) a százalékkal több jár. Újabb aktiválás a lejárathoz ad hozzá.
 */
export const XP_BOOST_ITEM_ID = 'xp-boost'
export const XP_BOOST_HOURS = 2
export const XP_BOOST_MS = XP_BOOST_HOURS * 60 * 60 * 1000
export const XP_BOOST_PERCENT = 50

/** A boostolt XP (lefelé kerekítve). */
export const boostedAmount = (base: number): number => Math.floor((base * (100 + XP_BOOST_PERCENT)) / 100)

/** Él-e még a boost? */
export const boostActive = (until: Date | string | null | undefined, now: number = Date.now()): boolean => !!until && new Date(until).getTime() > now

/** Az új lejárat egy aktiváláskor: ha még él a boost, ahhoz ad hozzá, különben mostantól számít. */
export const extendBoost = (current: Date | null | undefined, now: number = Date.now()): Date => new Date(Math.max(now, current?.getTime() ?? 0) + XP_BOOST_MS)