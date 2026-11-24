import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '../errors/club-error'
import { removeMemberSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { assertNotSelf, assertRankAbove, findMember, requireRole } from '../server/club-checks'

/** REMOVE MEMBER (kirúgás): legalább CAPTAIN, és csak nálad alacsonyabb rangút. A squad-tagságok kaszkádon törlődnek. */
export const removeMember = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(removeMemberSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const mine = await requireRole(data.clubId, me, 'CAPTAIN')
    const target = await findMember(data.memberId, data.clubId)
    assertNotSelf(me, target.userId)
    if (target.status === 'PENDING') throw new ClubError('NOT_ACCEPTED') // függő meghívót visszavonni kell
    assertRankAbove(mine.role, target.role)

    // ACTION
    return prisma.clubMember.delete({ where: { id: target.id }, select: { id: true } })
  })