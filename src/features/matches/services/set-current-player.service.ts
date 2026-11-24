import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '#/features/clubs/errors/club-error'
import { authed } from '#/features/clubs/server/authed'
import { setCurrentPlayerSchema } from '../schemas/match-update.schemas'
import { requireMatchPlayer } from '../server/match-checks'

/** SET CURRENT PLAYER: a csapat soron következő dobója. Csak játékos / létrehozó, futó meccsen. */
export const setCurrentPlayer = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(setCurrentPlayerSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const match = await requireMatchPlayer(data.matchId, me)
    if (match.status !== 'ONGOING') throw new ClubError('MATCH_LOCKED')
    const team = match.teams.find((t) => t.id === data.teamId)
    if (!team || !team.players.some((p) => p.id === data.playerId)) throw new ClubError('INVALID_MATCH')

    // ACTION
    await prisma.matchTeam.update({ where: { id: team.id }, data: { currentPlayerId: data.playerId } })
    return { id: match.id }
  })