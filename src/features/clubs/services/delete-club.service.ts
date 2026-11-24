import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { deleteClubSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { requireRole } from '../server/club-checks'

/** DELETE CLUB: csak a vezető. A tagok, squadok és squad-tagságok az adatbázis kaszkádján át törlődnek. */
export const deleteClub = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(deleteClubSchema)
  .handler(async ({ data, context: { me } }) => {
    await requireRole(data.clubId, me, 'LEADER')
    return prisma.club.delete({ where: { id: data.clubId }, select: { id: true } })
  })