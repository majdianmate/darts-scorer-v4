import type { CreateMatchInput } from '../schemas/create-match.schema'
import { viewOf, type ConfigOf, type SettingsView } from '../settings/define'
import { GAME_MODE_KEYS, GAME_MODES, modeView, type GameMode, type ModeConfigs, type ModeSettings } from '../settings/game-modes'
import { MATCH, MODE } from '../settings/match'

/** A meccs szerkezeti beállításai (formátum, legek, szett, kezdő): a `settings/match.ts` regiszterből. */
export type MatchValues = ConfigOf<typeof MATCH.defs>

/**
 * Az új meccs összes beállítása. A módonkénti beállítások mind megmaradnak (`configs`), így a módváltás nem
 * veszíti el, amit egy másik módban már beállítottál; létrehozáskor csak a kiválasztott mód beállításai mennek el.
 */
export interface NewMatchSettings {
  mode: GameMode
  /** A játékmódok beállításai (módonként): a `settings/<mód>.ts` regiszterekből. */
  configs: ModeConfigs
  match: MatchValues
}

const DEFAULT_CONFIGS = Object.fromEntries(GAME_MODE_KEYS.map((m) => [m, GAME_MODES[m].settings.defaults])) as ModeConfigs

export const DEFAULT_SETTINGS: NewMatchSettings = { mode: 'X01', configs: DEFAULT_CONFIGS, match: MATCH.defaults }

/**
 * A beállítások forrásai a lap sorrendjében: a mód választása, a kiválasztott mód szabályai, a meccs szerkezete.
 * Mindegyik: a regiszter (`view`), a jelenlegi értékei, és hogy egy módosítás hogyan kerül vissza az állapotba (`apply`).
 * Így a felület egyetlen ciklussal kirajzolja az összes sort; új regiszterhez csak ide kell egy elem.
 */
export interface SettingsSource {
  view: SettingsView
  values: Record<string, unknown>
  apply: (key: string, value: unknown) => NewMatchSettings
}

export function settingsSources(s: NewMatchSettings): SettingsSource[] {
  const mode = modeView(s.mode)
  return [
    { view: viewOf(MODE), values: { mode: s.mode }, apply: (_k, v) => ({ ...s, mode: v as GameMode }) },
    {
      view: mode,
      values: s.configs[s.mode],
      apply: (k, v) => ({ ...s, configs: { ...s.configs, [s.mode]: mode.set(s.configs[s.mode], k, v) as ModeConfigs[GameMode] } }),
    },
    {
      view: viewOf(MATCH),
      values: s.match,
      apply: (k, v) => ({ ...s, match: MATCH.set(s.match, k as keyof MatchValues, v) }),
    },
  ]
}

/** A létrehozás bemenetének a beállításokból származó része (a csapatok a következő lépésben jönnek). */
export function buildSettingsInput(s: NewMatchSettings, teamCount: number): Pick<CreateMatchInput, 'game' | 'format' | 'legs' | 'setsToWin' | 'starter' | 'startingTeam'> {
  return {
    game: { mode: s.mode, config: s.configs[s.mode] } as ModeSettings,
    ...s.match,
    startingTeam: Math.min(s.match.startingTeam, teamCount - 1),
  }
}