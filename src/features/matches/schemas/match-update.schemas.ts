import { z } from 'zod'
import { color, icon, id, smallName } from '#/features/clubs/schemas/club.schemas'

export const updateMatchSettingsSchema = z
  .object({
    matchId: id,
    startingScore: z.union([z.literal(301), z.literal(501), z.literal(701), z.literal(1001)]),
    inMode: z.enum(['STRAIGHT', 'DOUBLE']),
    outMode: z.enum(['DOUBLE', 'STRAIGHT', 'MASTER']),
    format: z.enum(['FIRST_TO', 'BEST_OF']),
    legs: z.number().int().min(1).max(21),
    /** null = nincs szett. */
    setsToWin: z.number().int().min(1).max(11).nullable(),
    /** Kiszállónál kérdezi a nyilak számát. Ha hiányzik, a meccs értéke marad. */
    askCheckout: z.boolean().optional(),
    /** Mentés után teljes képernyős pontszám + konfetti. Ha hiányzik, a meccs értéke marad. */
    celebrate: z.boolean().optional(),
    /** A meccs MINDEN csapata (a játékosok nem módosíthatók). */
    teams: z.array(z.object({ id, name: smallName, color, icon })).min(2).max(4),
  })
  // "best of" csak páratlan lehet
  .refine((d) => d.format === 'FIRST_TO' || d.legs % 2 === 1, { path: ['legs'] })

export type UpdateMatchSettingsInput = z.input<typeof updateMatchSettingsSchema>

export const setCurrentTeamSchema = z.object({ matchId: id, teamId: id })
export type SetCurrentTeamInput = z.input<typeof setCurrentTeamSchema>

export const setCurrentPlayerSchema = z.object({ matchId: id, teamId: id, playerId: id })
export type SetCurrentPlayerInput = z.input<typeof setCurrentPlayerSchema>