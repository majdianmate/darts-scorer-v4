/** A belépő animációk azonosítói (az `entrance` típusú tételek id-ja); minden id-hoz van egy megvalósítás a `components/entrance/` alatt. */
export const ENTRANCE_IDS = ['spotlight-walk', 'board-slam', 'neon-run', 'crimson-walk-on'] as const
export type EntranceId = (typeof ENTRANCE_IDS)[number]

export const isEntrance = (id: string | undefined | null): id is EntranceId => !!id && (ENTRANCE_IDS as readonly string[]).includes(id)

/** Egy belépő hossza (ms). Mozgáscsökkentésnél csak a statikus tábla látszik, rövidebb ideig. */
export const ENTRANCE_MS = 3200
export const ENTRANCE_REDUCED_MS = 1400
/** Egy meccs elején legfeljebb ennyi belépő játszódik le egymás után. */
export const ENTRANCE_MAX = 4