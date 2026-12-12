import type { Prisma } from '#/generated/prisma/client'
import type { MatchStructure } from '../engine/structure'
import { GAME_MODES, gameModeOf, type GameMode, type ModeConfig } from './game-modes'
import { MATCH } from './match'

/**
 * A `matches.settings` JSON: a meccs szerkezete (`MATCH` regiszter: format, legs, setsToWin, starter, startingTeam)
 * és a játékmód saját beállításai a `game` kulcs alatt. Egyetlen helyen áll össze és olvasódik vissza.
 */
export function storeSettings(match: ReturnType<typeof MATCH.pick>, game: unknown): Prisma.InputJsonObject {
  return { ...match, game } as unknown as Prisma.InputJsonObject
}

export interface ParsedSettings {
  mode: GameMode
  structure: MatchStructure
  match: ReturnType<typeof MATCH.parse>
  game: ModeConfig
}

/** A tárolt meccsből a beállítások, hibatűrően (hiányzó vagy hibás mezőre alapérték). */
export function parseSettings(gameMode: unknown, rawSettings: unknown): ParsedSettings {
  const mode = gameModeOf(gameMode)
  const raw = rawSettings && typeof rawSettings === 'object' && !Array.isArray(rawSettings) ? (rawSettings as Record<string, unknown>) : {}
  const match = MATCH.parse(raw)
  return {
    mode,
    match,
    structure: { format: match.format, legs: match.legs, setsToWin: match.setsToWin },
    game: GAME_MODES[mode].settings.parse(raw.game),
  }
}