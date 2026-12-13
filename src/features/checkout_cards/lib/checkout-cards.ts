import { checkoutRoute, dartLabel } from '#/features/match/lib/checkout-route'

/**
 * KISZÁLLÓ KÁRTYÁK: egy kártya egy kiszálló-értékre (2–170). Azt a játékost kapja meg, aki egy x01 legben erről a maradékról
 * szállt ki. Ha már megvan, a példányszám nő (×2, ×3 ...), és a felesleget a játékos a Cards oldalon Wolframra válthatja.
 * A kártyát a kör mentése adja (`server/award-checkout-cards.ts`, a leg végén), a váltást a `server/convert-cards.ts`; minden logika
 * a service-ekben él, az adatbázisban csak a táblák vannak. A ritkaság-sávok és az egy példányra járó Wolfram egyetlen helyen vannak: itt.
 */

export const CARD_RARITIES = ['common', 'rare', 'epic', 'legendary'] as const
export type CardRarity = (typeof CARD_RARITIES)[number]

export const CARD_RARITY_META: Record<CardRarity, { label: string; color: string; deep: string; wolfram: number }> = {
  common: { label: 'Common', color: '#94A3B8', deep: '#475569', wolfram: 20 },
  rare: { label: 'Rare', color: '#38BDF8', deep: '#0369A1', wolfram: 50 },
  epic: { label: 'Epic', color: '#C084FC', deep: '#6B21A8', wolfram: 120 },
  legendary: { label: 'Legendary', color: '#FBBF24', deep: '#B45309', wolfram: 300 },
}

/** Ritkaság a kiszálló értéke szerint: minél nagyobb, annál nehezebb. */
export function cardRarity(value: number): CardRarity {
  if (value <= 60) return 'common'
  if (value <= 100) return 'rare'
  if (value <= 140) return 'epic'
  return 'legendary'
}

/** Egy felesleges példány értéke Wolframban (a ritkaság szerint). */
export const duplicateWolfram = (value: number): number => CARD_RARITY_META[cardRarity(value)].wolfram

/** A váltható (felesleges) példányok: az első mindig megmarad. */
export const spareCopies = (c: Pick<OwnedCard, 'count'>): number => Math.max(0, c.count - 1)

/** Mennyi Wolframot ad a felesleg váltása: egy kártyára (`[c]`) vagy az összesre. */
export const convertValue = (cards: readonly OwnedCard[]): { copies: number; wolfram: number } =>
  cards.reduce((t, c) => ({ copies: t.copies + spareCopies(c), wolfram: t.wolfram + spareCopies(c) * duplicateWolfram(c.value) }), { copies: 0, wolfram: 0 })

export const MIN_CHECKOUT = 2
export const MAX_CHECKOUT = 170

/** Double outnál 3 nyíllal nem kiszállható értékek. A teszt ellenőrzi, hogy ez egyezik a motorral. */
export const IMPOSSIBLE_CHECKOUTS = [159, 162, 163, 165, 166, 168, 169] as const

/** Az összes kártya értéke, növekvő sorrendben (162 db). */
export const CHECKOUT_VALUES: readonly number[] = Array.from({ length: MAX_CHECKOUT - MIN_CHECKOUT + 1 }, (_, i) => i + MIN_CHECKOUT).filter(
  (v) => !(IMPOSSIBLE_CHECKOUTS as readonly number[]).includes(v),
)

export const isCheckoutValue = (v: number): boolean => CHECKOUT_VALUES.includes(v)

/** Néhány kártyának saját neve van (a többi csak a számát mutatja). */
const NAMES: Record<number, string> = { 2: 'Madhouse', 40: 'Double Top', 50: 'Bullseye', 100: 'Ton Out', 170: 'Big Fish' }
export const cardName = (value: number): string | null => NAMES[value] ?? null

/** A standard útvonal szövege (double out), pl. 170 → "T20 · T20 · Bull". */
export function cardRoute(value: number): string {
  const route = checkoutRoute(value, 'DOUBLE')
  return route ? route.map(dartLabel).join(' · ') : ''
}

/** Egy nyíl a tárolt formában (ugyanaz, mint a kör mentésében). */
export interface StoredDart {
  value: number
  mult: 'S' | 'D' | 'T'
}

export interface OwnedCard {
  value: number
  count: number
  firstAt: string
  /** Az első kiszállás nyilai (null = csak a pontot írták be). */
  darts: StoredDart[] | null
  /** Az első kiszállás nyílszáma (1–3), ha ismert. */
  dartsThrown: number | null
}

/** A saját kiszállás szövege a kártyán: "T20 · T20 · Bull", "3 darts" (nyilak nélkül) vagy "Score only". */
export function howLabel(c: Pick<OwnedCard, 'darts' | 'dartsThrown'>): string {
  if (c.darts && c.darts.length > 0) return c.darts.map((d) => dartLabel(d)).join(' · ')
  if (c.dartsThrown) return `${c.dartsThrown} dart${c.dartsThrown === 1 ? '' : 's'}`
  return 'Score only'
}

/** A gyűjtemény összegzése ritkaságonként. */
export function collectionStats(owned: readonly OwnedCard[]) {
  const have = new Set(owned.map((c) => c.value))
  const by = Object.fromEntries(CARD_RARITIES.map((r) => [r, { owned: 0, total: 0 }])) as Record<CardRarity, { owned: number; total: number }>
  let count = 0
  for (const v of CHECKOUT_VALUES) {
    const r = cardRarity(v)
    by[r].total += 1
    if (have.has(v)) {
      by[r].owned += 1
      count += 1
    }
  }
  return { owned: count, total: CHECKOUT_VALUES.length, by }
}