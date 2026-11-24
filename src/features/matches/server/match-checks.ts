import { prisma } from '#/db'
import { ClubError } from '#/features/clubs/errors/club-error'

/** NO_DUPLICATES: ugyanaz a játékos nem szerepelhet kétszer (egy meccsen sem csapatok között). */
export function assertNoDuplicates(keys: string[]) {
  if (new Set(keys).size !== keys.length) throw new ClubError('DUPLICATE_PLAYER')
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
  if (count !== others.length) throw new ClubError('NOT_FRIENDS')
}

/**
 * MATCH_PLAYER: a meccs létezik, és te játékos vagy benne (vagy te hoztad létre) → különben NOT_FOUND.
 * A nézők (klubtagok) ezzel nem módosíthatnak. Visszaadja a csapatokat/játékosokat és a körök számát.
 */
export async function requireMatchPlayer(matchId: string, me: string) {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    select: {
      id: true,
      status: true,
      createdById: true,
      gameConfig: true,
      teams: { select: { id: true, players: { select: { id: true, userId: true } } } },
      _count: { select: { turns: true } },
    },
  })
  if (!match) throw new ClubError('NOT_FOUND')
  const isPlayer = match.createdById === me || match.teams.some((t) => t.players.some((p) => p.userId === me))
  if (!isPlayer) throw new ClubError('NOT_FOUND')
  return match
}