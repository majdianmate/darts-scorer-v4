import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '../errors/club-error'
import { rejectClubInviteSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { findInvite } from '../server/club-checks'

/** REJECT CLUB INVITE: a meghívó a tiéd kell legyen; a tag-sor törlődik. */
export const rejectClubInvite = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(rejectClubInviteSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const invite = await findInvite(data.memberId)
    if (invite.userId !== me) throw new ClubError('NOT_FOUND')

    // ACTION
    return prisma.clubMember.delete({ where: { id: invite.id }, select: { id: true } })
  })