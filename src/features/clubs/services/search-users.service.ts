import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { searchUsersSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'

export const searchUsers = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(searchUsersSchema)
  .handler(async ({ data: { term, clubId }, context: { me } }) => {
    if (term.length < 3) return []

    const users = await prisma.user.findMany({
      where: {
        id: { not: me },
        isOnboarded: true,
        OR: [
          { name: { contains: term, mode: 'insensitive' } },
          { displayName: { contains: term, mode: 'insensitive' } },
          { username: { contains: term, mode: 'insensitive' } },
          { email: { equals: term, mode: 'insensitive' } },
        ],
        NOT: [
          { friendshipsSent: { some: { addresseeId: me, status: 'BLOCKED' } } },
          { friendshipsReceived: { some: { requesterId: me, status: 'BLOCKED' } } },
        ],
        ...(clubId ? { clubMemberships: { none: { clubId } } } : {}),
      },
      take: 40,
      select: { id: true, name: true, displayName: true, username: true, image: true },
    })

    const friendRows = await prisma.friendship.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [
          { requesterId: me, addresseeId: { in: users.map((u) => u.id) } },
          { addresseeId: me, requesterId: { in: users.map((u) => u.id) } },
        ],
      },
      select: { requesterId: true, addresseeId: true },
    })
    const friends = new Set(friendRows.map((f) => (f.requesterId === me ? f.addresseeId : f.requesterId)))

    return users
      .map((u) => ({
        id: u.id,
        name: u.name,
        displayName: u.displayName ?? u.name,
        username: u.username ?? '',
        image: u.image,
        isFriend: friends.has(u.id),
      }))
      .sort((a, b) => Number(b.isFriend) - Number(a.isFriend) || a.displayName.localeCompare(b.displayName))
      .slice(0, 10)
  })