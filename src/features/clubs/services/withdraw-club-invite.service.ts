import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { withdrawClubInviteSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { assertOwnerOrStaff, findInvite, requireRole } from '../server/club-checks'

/** WITHDRAW CLUB INVITE: a klub tagja, és te küldted VAGY legalább CAPTAIN vagy. */
export const withdrawClubInvite = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(withdrawClubInviteSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const invite = await findInvite(data.memberId)
    const mine = await requireRole(invite.clubId, me, 'MEMBER')
    assertOwnerOrStaff(me, mine.role, invite.invitedById)

    // ACTION
    return prisma.clubMember.delete({ where: { id: invite.id }, select: { id: true } })
  })