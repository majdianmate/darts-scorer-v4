import { z } from 'zod'
import { GAME_MODES, type GameMode } from '../settings/game-modes'
import { MATCH } from '../settings/match'
import { color, icon, id, teamName } from './primitives'

const { X01 } = { X01: GAME_MODES.X01.settings }

/**
 * A játékmód és a beállításai: `{ mode, config }`. A `config` mezői a mód regiszteréből jönnek (`settings/<mód>.ts`),
 * a hiányzó érték alapérték. ÚJ MÓD = egy új elem ide (a típus-ellenőrzés jelzi, ha kimarad).
 */
export const gameSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('X01'), config: z.object(X01.createShape).default(X01.defaults) }),
])

// Fordítási idejű ellenőrzés: minden `GameMode`-nak van ága a `gameSchema`-ban
type Covered = z.input<typeof gameSchema>['mode']
const _allModesCovered: GameMode extends Covered ? true : never = true
void _allModesCovered

/** Egy csapat; a játékos alakja a forrástól függ (klub-meccsnél klubtag, barát-meccsnél user). A sorrend = a csapaton belüli dobási sorrend. */
const teams = <P extends z.ZodType>(player: P) =>
  z
    .array(z.object({ name: teamName, color, icon: icon.optional(), players: z.array(player).min(1).max(4) }))
    .min(2)
    .max(4)

/** A meccs szerkezete (format, legs, setsToWin, starter, startingTeam): a `settings/match.ts` regiszterből, hiányzó érték = alapérték. */
const common = { game: gameSchema, ...MATCH.createShape, /** A létrehozó ELO Shieldet használ ebben a meccsen (a saját játékosára). */ useShield: z.boolean().optional() }

/**
 * A meccs forrása szabja meg az alakot (ugyanez a `server/match-source.ts` middleware bemenete is):
 *  - CLUB: klub (`clubId`) és klubtagok (`memberId`)
 *  - FRIENDS: userek (`userId`), klub nélkül
 */
export const createMatchSchema = z
  .discriminatedUnion('kind', [
    z.object({ kind: z.literal('CLUB'), clubId: id, ...common, teams: teams(z.object({ memberId: id })) }),
    z.object({ kind: z.literal('FRIENDS'), clubId: z.never().optional(), ...common, teams: teams(z.object({ userId: id })) }),
  ])
  // "best of" csak páratlan lehet
  .refine((d) => d.format === 'FIRST_TO' || d.legs % 2 === 1, { path: ['legs'] })

export type CreateMatchInput = z.input<typeof createMatchSchema>