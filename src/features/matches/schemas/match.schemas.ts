import { z } from 'zod'
import { color, icon, id, smallName } from '#/features/clubs/schemas/club.schemas'

// Klub-meccsnél a játékos klubtag (memberId), barát-meccsnél user (userId).
const playerRef = z.object({ memberId: id.optional(), userId: id.optional() })

const team = z.object({
  name: smallName,
  color,
  icon: icon.optional(),
  /** A sorrend = a csapaton belüli dobási sorrend. */
  players: z.array(playerRef).min(1).max(4),
})

export const createMatchSchema = z
  .object({
    kind: z.enum(['CLUB', 'FRIENDS']),
    clubId: id.optional(),

    startingScore: z.union([z.literal(301), z.literal(501), z.literal(701), z.literal(1001)]),
    inMode: z.enum(['STRAIGHT', 'DOUBLE']),
    outMode: z.enum(['DOUBLE', 'STRAIGHT', 'MASTER']),
    format: z.enum(['FIRST_TO', 'BEST_OF']),
    /** Szettnél: a legek száma egy szetten belül. */
    legs: z.number().int().min(1).max(21),
    /** null = nincs szett, különben "first to N szett". */
    setsToWin: z.number().int().min(1).max(11).nullable(),
    starter: z.enum(['RANDOM', 'BULL_OFF', 'PICK']),
    /** PICK esetén a kezdő csapat indexe. */
    startingTeam: z.number().int().min(0).max(3).optional(),

    /** Kiszállónál megkérdezi, hány nyilat dobtál és hányat a kiszállóra (total módban). */
    askCheckout: z.boolean().default(true),
    /** Mentés után teljes képernyős pontszám + konfetti. */
    celebrate: z.boolean().default(true),

    teams: z.array(team).min(2).max(4),
  })
  // "best of" csak páratlan lehet
  .refine((d) => d.format === 'FIRST_TO' || d.legs % 2 === 1, { path: ['legs'] })

export type CreateMatchInput = z.input<typeof createMatchSchema>