import { getItem } from './catalog'

/** Egy belépő azonosítója: az `entrance` típusú tétel id-ja (a megvalósítás a tétel saját fájljában van: `items/entrance/`). */
export type EntranceId = string

/** Belépő-e az id? (Az ismeretlen vagy más típusú tétel nem az.) */
export const isEntrance = (id: string | undefined | null): id is EntranceId => !!id && getItem(id)?.type === 'entrance'

/** Egy belépő hossza (ms). Mozgáscsökkentésnél csak a statikus tábla látszik, rövidebb ideig. */
export const ENTRANCE_MS = 3200
export const ENTRANCE_REDUCED_MS = 1400
/** Egy meccs elején legfeljebb ennyi belépő játszódik le egymás után. */
export const ENTRANCE_MAX = 4
