import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '../errors/club-error'
import { removeMemberFromSquadSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { findSquad } from '../server/club-checks'

/** REMOVE MEMBER FROM SQUAD: bármelyik klubtag. */
export const removeMemberFromSquad = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(removeMemberFromSquadSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const { squad } = await findSquad(data.squadId, me)
    const row = await prisma.clubSquadMember.findUnique({
      where: { squadId_clubMemberId: { squadId: squad.id, clubMemberId: data.memberId } },
      select: { id: true },
    })
    if (!row) throw new ClubError('NOT_IN_SQUAD')

    // ACTION
    return prisma.clubSquadMember.delete({ where: { id: row.id }, select: { id: true } })
  })