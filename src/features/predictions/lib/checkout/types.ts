import type { OutMode } from '#/features/match/engine/checkout'

/** Hány kör indult pontosan `x` maradékról, és ezekből hányban sikerült a kiszállás. */
export interface FinishCount {
  x: number
  attempts: number
  hits: number
}

/** Egy játékos kiszálló-története: minden kör, ami kiszállható maradékról indult (a meccsei összesen). */
export interface CheckoutPlayer {
  id: string
  name: string
  username: string
  image: string | null
  byValue: FinishCount[]
  /** Hány lezárt X01 meccset talált a szerver a szűrőkkel, és ebből hányat használt fel (a kiszálló szabály egyezett). Hibakereséshez. */
  matchesFound: number
  matchesUsed: number
}

/** A checkout-modellek bemenete egy játékosra: melyik maradékra kérdezünk, és milyen kiszálló szabállyal. */
export interface CheckoutInput {
  target: number
  outMode: OutMode
  player: CheckoutPlayer
  /** Mindenki (a vendégekkel együtt) összesített kiszálló körei maradékonként. */
  population: FinishCount[]
}

export interface CheckoutRecords {
  players: CheckoutPlayer[]
  population: FinishCount[]
}
