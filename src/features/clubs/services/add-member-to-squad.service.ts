import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '../errors/club-error'
import { addMemberToSquadSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { assertMembersInClub, findSquad } from '../server/club-checks'
import { uniqueOr } from '../server/unique-or'

/** ADD MEMBER TO SQUAD: bármelyik klubtag; a hozzáadott tag ebből a klubból való (vendég is lehet). */
export const addMemberToSquad = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(addMemberToSquadSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const { squad } = await findSquad(data.squadId, me)
    await assertMembersInClub(squad.clubId, [data.memberId])

    const exists = await prisma.clubSquadMember.findUnique({
      where: { squadId_clubMemberId: { squadId: squad.id, clubMemberId: data.memberId } },
      select: { id: true },
    })
    if (exists) throw new ClubError('ALREADY_IN_SQUAD')

    // ACTION
    return uniqueOr(
      'ALREADY_IN_SQUAD',
      prisma.clubSquadMember.create({
        data: { squadId: squad.id, clubMemberId: data.memberId, clubId: squad.clubId },
        select: { id: true },
      }),
    )
  })