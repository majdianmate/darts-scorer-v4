import { getItem } from './catalog'

/** Egy victory effekt azonosítója: a `victoryFx` típusú tétel id-ja (a megvalósítás a tétel saját fájljában van: `items/victory-fx/`). */
export type VictoryFxId = string

/** Victory effekt-e az id? (Az ismeretlen vagy más típusú tétel nem az.) */
export const isVictoryFx = (id: string | undefined | null): id is VictoryFxId => !!id && getItem(id)?.type === 'victoryFx'

/** Egy effekt hossza (ms). Mozgáscsökkentésnél csak a statikus felirat jelenik meg, rövidebb ideig. */
export const VICTORY_FX_MS = 3400
export const VICTORY_FX_REDUCED_MS = 1500
