import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { leaveClubSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { requireRole } from '../server/club-checks'
import { ClubError } from '../errors/club-error'

/** LEAVE CLUB: a saját tag-sorod törlése. A vezető nem léphet ki (előbb át kell adnia a vezetést). */
export const leaveClub = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(leaveClubSchema)
  .handler(async ({ data, context: { me } }) => {
    const mine = await requireRole(data.clubId, me, 'MEMBER')
    if (mine.role === 'LEADER') throw new ClubError('IS_LEADER')
    return prisma.clubMember.delete({ where: { id: mine.memberId }, select: { id: true } })
  })