import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '#/features/clubs/errors/club-error'
import { authed } from '#/features/clubs/server/authed'
import { getMatchSchema } from '../schemas/match-query.schemas'
import { matchDetailSelect } from '../server/match-selects'

/**
 * GET MATCH: a meccs teljes állapota. Hozzáfér, aki
 *  - szerepel a meccsben (játékos) vagy ő hozta létre, VAGY
 *  - klub-meccsnél a klub elfogadott tagja (élőben követheti).
 * Mindenki más NOT_FOUND-ot kap: a meccs létezése nem derül ki.
 */
export const getMatch = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(getMatchSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const match = await prisma.match.findUnique({ where: { id: data.matchId }, select: matchDetailSelect })
    if (!match) throw new ClubError('NOT_FOUND')

    const isPlayer = match.createdById === me || match.teams.some((t) => t.players.some((p) => p.userId === me))
    if (!isPlayer) {
      const member = match.clubId
        ? await prisma.clubMember.findFirst({ where: { clubId: match.clubId, userId: me, status: 'ACCEPTED' }, select: { id: true } })
        : null
      if (!member) throw new ClubError('NOT_FOUND')
    }

    // ACTION
    return { ...match, isPlayer }
  })