import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { removeGuestSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { assertOwnerOrStaff, findGuest, requireRole } from '../server/club-checks'

/** REMOVE GUEST: a felvevő VAGY legalább CAPTAIN törölheti. */
export const removeGuest = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(removeGuestSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const guest = await findGuest(data.memberId)
    const mine = await requireRole(guest.clubId, me, 'MEMBER')
    assertOwnerOrStaff(me, mine.role, guest.createdById)

    // ACTION
    return prisma.clubMember.delete({ where: { id: guest.id }, select: { id: true } })
  })