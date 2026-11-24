import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '../errors/club-error'
import { acceptClubInviteSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { findInvite } from '../server/club-checks'

/** ACCEPT CLUB INVITE: a meghívó (PENDING tag-sor) a tiéd kell legyen. Visszaadja a klub id-t. */
export const acceptClubInvite = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(acceptClubInviteSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const invite = await findInvite(data.memberId)
    if (invite.userId !== me) throw new ClubError('NOT_FOUND')

    // ACTION
    return prisma.clubMember.update({ where: { id: invite.id }, data: { status: 'ACCEPTED' }, select: { clubId: true } })
  })