import { z } from 'zod'
import { GAME_MODES } from '../settings/game-modes'
import { MATCH } from '../settings/match'
import { color, icon, id, teamName } from './primitives'

const { X01 } = { X01: GAME_MODES.X01.settings }

/**
 * A futó meccs módosítása: a beállítások (a hiányzó érték nem változik) és a csapatok kinézete.
 * Hogy mi módosítható még (zárolás), azt a regiszterek (`edit`) döntik el a szerveren.
 * ÚJ MÓD = egy új elem a `game` uniójába (a típus-ellenőrzés jelzi, ha kimarad).
 */
export const updateMatchSchema = z.object({
  matchId: id,
  match: z.object(MATCH.updateShape),
  game: z.discriminatedUnion('mode', [z.object({ mode: z.literal('X01'), config: z.object(X01.updateShape) })]),
  teams: z.array(z.object({ id, name: teamName, color, icon })).min(2).max(4),
})

export type UpdateMatchInput = z.input<typeof updateMatchSchema>