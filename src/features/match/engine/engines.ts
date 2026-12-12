import type { GameMode } from '../settings/game-modes'
import { applyVisit, initialState, type X01Config, type X01State } from './x01'

/**
 * A játékmódok szabálymotorjai. A szerver (létrehozás, kör mentése) CSAK ezen a regiszteren át hívja a motort,
 * így új mód felvétele nem érinti a szervert. Most az állapot típusa az X01-é; új módnál ez általánosodik.
 */
export interface GameEngine {
  initialState: (teams: { id: string; players: string[] }[], startingTeamId: string, config: never) => X01State
  applyVisit: typeof applyVisit
}

export const ENGINES: Record<GameMode, GameEngine> = {
  X01: { initialState: (teams, starter, config) => initialState(teams, starter, config as X01Config), applyVisit },
}