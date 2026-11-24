import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '#/features/clubs/errors/club-error'
import { authed } from '#/features/clubs/server/authed'
import { requireMatchPlayer } from '../server/match-checks'
import { setCurrentTeamSchema } from '../schemas/match-update.schemas'

/** SET CURRENT TEAM: ki dob most. Csak játékos / létrehozó, futó meccsen. */
export const setCurrentTeam = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(setCurrentTeamSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const match = await requireMatchPlayer(data.matchId, me)
    if (match.status !== 'ONGOING') throw new ClubError('MATCH_LOCKED')
    if (!match.teams.some((t) => t.id === data.teamId)) throw new ClubError('INVALID_MATCH')

    // ACTION
    await prisma.match.update({ where: { id: match.id }, data: { currentTeamId: data.teamId } })
    return { id: match.id }
  })