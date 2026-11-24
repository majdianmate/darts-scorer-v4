import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '../errors/club-error'
import { getClubSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { requireRole } from '../server/club-checks'
import { clubArgs, toClub, type MyClub } from '../types/club.types'

/** GET CLUB: egy klub teljes adata (tagok, squadok) + az én rangom. Csak a klub tagja láthatja. */
export const getClub = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(getClubSchema)
  .handler(async ({ data, context: { me } }): Promise<MyClub> => {
    // CHECK
    const mine = await requireRole(data.clubId, me, 'MEMBER')

    // ACTION
    const club = await prisma.club.findUnique({ where: { id: data.clubId }, ...clubArgs })
    if (!club) throw new ClubError('NOT_FOUND')
    return { ...toClub(club), myRole: mine.role, myMemberId: mine.memberId }
  })