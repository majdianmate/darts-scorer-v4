import { z } from 'zod'
import { id } from '#/features/clubs/schemas/club.schemas'

export const getClubMatchesSchema = z.object({ clubId: id })
export const getMatchSchema = z.object({ matchId: id })