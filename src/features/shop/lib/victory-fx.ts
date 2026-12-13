/** A victory effektek azonosítói (a `victoryFx` típusú tételek id-ja); minden id-hoz van egy megvalósítás a `components/victory/` alatt. */
export const VICTORY_FX_IDS = ['confetti-pop', 'champion-stand', 'golden-hour', 'dart-storm', 'crimson-reign'] as const
export type VictoryFxId = (typeof VICTORY_FX_IDS)[number]

export const isVictoryFx = (id: string | undefined | null): id is VictoryFxId => !!id && (VICTORY_FX_IDS as readonly string[]).includes(id)

/** Egy effekt hossza (ms). Mozgáscsökkentésnél csak a statikus felirat jelenik meg, rövidebb ideig. */
export const VICTORY_FX_MS = 3400
export const VICTORY_FX_REDUCED_MS = 1500