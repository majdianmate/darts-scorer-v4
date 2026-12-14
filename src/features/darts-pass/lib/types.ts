/** A pass két sávja: a FREE mindenkinek jár, a PREMIUM csak a megvásárlás után vehető át. */
export const TRACKS = ['FREE', 'PREMIUM'] as const
export type Track = (typeof TRACKS)[number]

/**
 * Egy jutalom. Új fajta jutalom = új ág ide + a `server/grant-reward.ts` és a `lib/reward-view.ts` egy-egy ága.
 *  - wolfram: Wolfram jóváírás
 *  - item:    shop tétel a készletbe (a fogyóeszköz, pl. ELO Shield, darabszámmal; ha a kozmetikum már megvan, Wolfram jár helyette)
 *  - choice:  választható tétel a megadottak közül (átvételkor kell megadni)
 *  - soon:    még nem létező tétel helyfoglalója (pl. Mythic): megjelenik, de átvenni még nem lehet
 */
export type PassReward =
  | { kind: 'wolfram'; amount: number }
  | { kind: 'item'; itemId: string; qty?: number }
  | { kind: 'choice'; options: readonly string[] }
  | { kind: 'soon'; label: string; type: string; mythic?: boolean }

export type RewardTable = Record<Track, Record<number, PassReward>>

/**
 * A meccs végi XP szabályai (passonként külön, így egy tematikus pass másképp is jutalmazhat).
 *  - placement: helyezés szerinti XP a csapatok számától függően (a tömb a helyezés szerinti sorrend)
 *  - checkout:  a játékos legnagyobb kiszállója a meccsen: floor(kiszálló / divisor), legfeljebb cap
 *  - average:   a játékos 3 nyilas átlaga a meccsen: floor(átlag * factor), legfeljebb cap; csak minDarts nyíl felett
 *  - daily:     a nap első rangsorolt meccséért járó fix bónusz
 */
export interface XpRules {
  placement: Record<number, readonly number[]>
  checkout: { divisor: number; cap: number }
  average: { factor: number; cap: number; minDarts: number }
  daily: number
}

/**
 * A pass színei. Minden szín CSS változóvá válik az oldal gyökerén (`lib/theme.ts`), a komponensek csak a változókat használják,
 * ezért egy új téma (kristály, crimson, arany ...) csak egy új objektum a pass fájljában.
 *  - accent:     a fő szín: fejlécek, szegélyek, kitöltött sáv, gombok
 *  - accentDeep: sötétebb árnyalat: árnyék, aktív szegély
 *  - accentSoft: világos árnyalat: szöveg és csúcsfény a sötét alapon
 *  - onAccent:   olvasható szín az accent felett (szöveg a gombon)
 *  - premium:    a prémium sáv és a prémium gomb színe
 *  - milestone:  a nagy (mérföldkő) jutalmak átmenete, három szín
 *  - backdrop:   a háttér alapszíne és a fénye (a háttér rajza a CSS-ben van)
 */
export interface PassTheme {
  accent: string
  accentDeep: string
  accentSoft: string
  onAccent: string
  premium: string
  milestone: readonly [string, string, string]
  backdrop: { base: string; glow: string }
}

export interface PassDef {
  /** A pass azonosítója (a fájl neve a `passes/` mappában); ez kerül a `pass_id` oszlopokba és az URL-be. */
  id: string
  /** A passok listájának sorrendje (kisebb elöl). */
  order: number
  name: string
  maxLevel: number
  /** Mennyi XP kell az (n-1)-edik szintről az n-edikre (n = 1..maxLevel). */
  levelCost: (n: number) => number
  /** A prémium ára Wolframban; `null` = a passnak nincs prémium sávja (az alap pass). */
  premiumPrice: number | null
  rewards: RewardTable
  xp: XpRules
  theme: PassTheme
  /** A nagy jutalmú szintek: ezeket színezi a sáv (a Mythic és a választós jutalom is ilyen). */
  milestones: readonly number[]
  /** Meddig szerezhető a pass: ISO időpont (pl. '2027-03-31T23:59:59+02:00'); `null` = határidő nélkül (végtelen). Csak megjelenítés: a passok listájának szalagja (`lib/availability.ts`). */
  endsAt: string | null
}