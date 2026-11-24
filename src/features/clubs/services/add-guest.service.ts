import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { addGuestSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { assertGuestNameFree, requireRole } from '../server/club-checks'
import { newGuestCode } from '../server/guest-code'
import { uniqueOr } from '../server/unique-or'

export const addGuest = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(addGuestSchema)
  .handler(async ({ data: { clubId, name }, context: { me } }) => {
    // CHECK: tag vagy, és a név szabad a klubban
    await requireRole(clubId, me, 'MEMBER')
    await assertGuestNameFree(clubId, name)

    // ACTION: vendég sor belépőkóddal
    const joinCode = await newGuestCode()
    const row = await uniqueOr(
      'NAME_TAKEN',
      prisma.clubMember.create({
        data: { clubId, guestName: name, joinCode, role: 'GUEST', status: 'ACCEPTED', createdById: me },
        select: { id: true },
      }),
    )
    return { memberId: row.id, joinCode }
  })