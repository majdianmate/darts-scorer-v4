import { prisma } from '#/db'
import { MatchError } from '../errors/match-error'

/** NO_DUPLICATES: ugyanaz a játékos nem szerepelhet kétszer (egy meccsen sem csapatok között). */
export function assertNoDuplicates(keys: string[]) {
  if (new Set(keys).size !== keys.length) throw new MatchError('DUPLICATE_PLAYER')
}

/** CLUB_MEMBER: a user a klub elfogadott tagja, különben NOT_CLUB_MEMBER. */
export async function assertClubMember(clubId: string, userId: string) {
  const member = await prisma.clubMember.findFirst({ where: { clubId, userId, status: 'ACCEPTED' }, select: { id: true } })
  if (!member) throw new MatchError('NOT_CLUB_MEMBER')
}

/** MEMBERS_IN_CLUB: minden id a klub elfogadott tagja (vendég is lehet), különben INVALID_PLAYER. */
export async function assertMembersInClub(clubId: string, memberIds: string[]) {
  const count = await prisma.clubMember.count({ where: { clubId, status: 'ACCEPTED', id: { in: memberIds } } })
  if (count !== memberIds.length) throw new MatchError('INVALID_PLAYER')
}

/** USERS_OK: mind létezik és befejezte a regisztrációt, különben INVALID_PLAYER. */
export async function assertUsersExist(userIds: string[]) {
  const count = await prisma.user.count({ where: { id: { in: userIds }, isOnboarded: true } })
  if (count !== userIds.length) throw new MatchError('INVALID_PLAYER')
}

/** FRIENDS: a megadott userek mind elfogadott barátaim (saját magam kivétel), különben NOT_FRIENDS. */
export async function assertFriends(me: string, userIds: string[]) {
  const others = userIds.filter((u) => u !== me)
  if (others.length === 0) return
  const count = await prisma.friendship.count({
    where: {
      status: 'ACCEPTED',
      OR: [
        { requesterId: me, addresseeId: { in: others } },
        { addresseeId: me, requesterId: { in: others } },
      ],
    },
  })
  if (count !== others.length) throw new MatchError('NOT_FRIENDS')
}