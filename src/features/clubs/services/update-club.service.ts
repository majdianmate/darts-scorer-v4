import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { updateClubSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { diff, requireRole } from '../server/club-checks'
import { ClubError } from '../errors/club-error'

export const updateClub = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(updateClubSchema)
  .handler(async ({ data: { clubId, ...patch }, context: { me } }) => {
    // CHECK: legalább kapitány vagy, és tényleg változik valami
    await requireRole(clubId, me, 'CAPTAIN')
    const club = await prisma.club.findUnique({ where: { id: clubId }, select: { name: true, color: true, icon: true, banner: true } })
    if (!club) throw new ClubError('NOT_FOUND')
    const changes = diff(club, patch)

    // ACTION
    return prisma.club.update({ where: { id: clubId }, data: { ...changes, updatedById: me }, select: { id: true } })
  })