import { viewOf, type ConfigOf, type SettingsView } from './define'
import { X01 } from './x01'

/**
 * A játékmódok regisztere. ÚJ MÓD = egy új beállítás-fájl (mint x01.ts) + egy sor ide + egy motor az `engine/engines.ts`-ben.
 * A kulcs kerül a `matches.game_mode` oszlopba (szöveg: a kód validálja, az adatbázisnak nem kell enum).
 * `available`: játszható-e már (van szabálymotorja). A nem játszható mód látszik a választóban, de nem választható.
 */
export const GAME_MODES = {
  X01: { label: 'X01', settings: X01, available: true },
} as const

export type GameMode = keyof typeof GAME_MODES

export const GAME_MODE_KEYS = Object.keys(GAME_MODES) as GameMode[]

/** Módonként a beállítások típusa: `ModeConfigs['X01']` = `{ startingScore, inMode, outMode, ... }`. */
export type ModeConfigs = { [M in GameMode]: ConfigOf<(typeof GAME_MODES)[M]['settings']['defs']> }

/** Egy mód beállításai. Szűkítve a módra (`ModeConfig<'X01'>`), különben bármelyik mód. */
export type ModeConfig<M extends GameMode = GameMode> = ModeConfigs[M]

/** Mód + a hozzá tartozó beállítások: a `mode` szerint szűkíthető. */
export type ModeSettings = { [M in GameMode]: { mode: M; config: ModeConfigs[M] } }[GameMode]

export const isGameMode = (v: unknown): v is GameMode => typeof v === 'string' && Object.hasOwn(GAME_MODES, v)

/** Játszható-e a mód (van szabálymotorja). */
export const isModeAvailable = (mode: GameMode): boolean => GAME_MODES[mode].available

/** A tárolt `game_mode`-ból a mód; ismeretlen értékre X01. */
export const gameModeOf = (v: unknown): GameMode => (isGameMode(v) ? v : 'X01')

/** A meccs tárolt (mode, game) párjából a beállítások, hibatűrően. */
export function parseModeSettings(mode: unknown, rawConfig: unknown): ModeSettings {
  const m = gameModeOf(mode)
  return { mode: m, config: GAME_MODES[m].settings.parse(rawConfig) } as ModeSettings
}

/** A mód beállításai a felülethez (szűk típusok nélkül). */
export const modeView = (mode: GameMode): SettingsView => viewOf(GAME_MODES[mode].settings)