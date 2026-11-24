import { prisma } from '#/db'
import type { ClubRole } from '#/generated/prisma/client'
import { ClubError } from '../errors/club-error'

// A közös ellenőrzések: egyszer megírva, névvel hívva a service-ekből.
// Mindegyik hibát dob (throw new ClubError), vagy visszaadja, amit lekért, hogy az action ne kérdezze le újra.

// ── Rangok ──────────────────────────────────────────────────────────
const RANK: Record<ClubRole, number> = { GUEST: 0, MEMBER: 1, CAPTAIN: 2, LEADER: 3 }
export const rank = (role: ClubRole) => RANK[role]

/** ROLE: a user a klub ELFOGADOTT tagja és legalább `min` rangú. Nem tag → NOT_FOUND, alacsony rang → FORBIDDEN. */
export async function requireRole(clubId: string, userId: string, min: ClubRole) {
  const member = await prisma.clubMember.findFirst({
    where: { clubId, userId, status: 'ACCEPTED' },
    select: { id: true, role: true },
  })
  if (!member) throw new ClubError('NOT_FOUND')
  if (rank(member.role) < rank(min)) throw new ClubError('FORBIDDEN')
  return { role: member.role, memberId: member.id }
}

// ── Keresések ───────────────────────────────────────────────────────

/** FIND_MEMBER: a tag-sor ebből a klubból (bármilyen státuszban). */
export async function findMember(memberId: string, clubId: string) {
  const member = await prisma.clubMember.findFirst({ where: { id: memberId, clubId } })
  if (!member) throw new ClubError('NOT_FOUND')
  return member
}

/** FIND_INVITE: a függő meghívó (PENDING tag-sor). */
export async function findInvite(memberId: string) {
  const invite = await prisma.clubMember.findFirst({ where: { id: memberId, status: 'PENDING' } })
  if (!invite) throw new ClubError('NOT_FOUND')
  return invite
}

/** FIND_GUEST: a vendég tag-sor. */
export async function findGuest(memberId: string) {
  const guest = await prisma.clubMember.findFirst({ where: { id: memberId, role: 'GUEST' } })
  if (!guest) throw new ClubError('NOT_FOUND')
  return guest
}

/** FIND_SQUAD: a squad, majd ROLE(squad.clubId, MEMBER). */
export async function findSquad(squadId: string, userId: string) {
  const squad = await prisma.clubSquad.findUnique({ where: { id: squadId } })
  if (!squad) throw new ClubError('NOT_FOUND')
  const me = await requireRole(squad.clubId, userId, 'MEMBER')
  return { squad, role: me.role, memberId: me.memberId }
}

// ── Felhasználók ────────────────────────────────────────────────────

/** USER_OK: mind létezik és befejezte a regisztrációt, különben NOT_FOUND. */
export async function requireUsers(userIds: string[]) {
  if (userIds.length === 0) return
  const count = await prisma.user.count({ where: { id: { in: userIds }, isOnboarded: true } })
  if (count !== userIds.length) throw new ClubError('NOT_FOUND')
}

/** NOT_BLOCKED: egyik irányban sincs letiltás köztetek, különben CANNOT_INVITE. */
export async function assertNotBlocked(me: string, others: string[]) {
  if (others.length === 0) return
  const blocked = await prisma.friendship.count({
    where: {
      status: 'BLOCKED',
      OR: [
        { requesterId: me, addresseeId: { in: others } },
        { addresseeId: me, requesterId: { in: others } },
      ],
    },
  })
  if (blocked > 0) throw new ClubError('CANNOT_INVITE')
}

/** NOT_SELF: nem önmagadon végzed, különben SELF. */
export function assertNotSelf(me: string, target: string | null) {
  if (target === me) throw new ClubError('SELF')
}

// ── Rangok összevetése, tagok, változás ─────────────────────────────

/** RANK_ABOVE: a te rangod szigorúan magasabb a célpontnál, különben FORBIDDEN. */
export function assertRankAbove(myRole: ClubRole, targetRole: ClubRole) {
  if (rank(myRole) <= rank(targetRole)) throw new ClubError('FORBIDDEN')
}

/** MEMBERS_IN_CLUB: minden id a klub elfogadott tagja (vendég is lehet), különben INVALID_MEMBER. */
export async function assertMembersInClub(clubId: string, memberIds: string[]) {
  if (memberIds.length === 0) return
  const count = await prisma.clubMember.count({ where: { clubId, status: 'ACCEPTED', id: { in: memberIds } } })
  if (count !== memberIds.length) throw new ClubError('INVALID_MEMBER')
}

/** CHANGED: csak a tényleg különböző mezőket adja vissza (`undefined` = nincs megadva). */
export function changedFields<T extends object>(current: T, patch: Partial<T>): Partial<T> {
  const changes: Partial<T> = {}
  for (const key of Object.keys(patch) as (keyof T)[]) {
    const next = patch[key]
    if (next !== undefined && next !== current[key]) changes[key] = next
  }
  return changes
}

/** CHANGED: mint a changedFields, de ha semmi nem változik, NO_CHANGES. */
export function diff<T extends object>(current: T, patch: Partial<T>): Partial<T> {
  const changes = changedFields(current, patch)
  if (Object.keys(changes).length === 0) throw new ClubError('NO_CHANGES')
  return changes
}

/** OWNER_OR_STAFF: a létrehozó, vagy legalább CAPTAIN, különben FORBIDDEN (vendég kezelése). */
export function assertOwnerOrStaff(me: string, myRole: ClubRole, createdById: string | null) {
  if (createdById !== me && rank(myRole) < rank('CAPTAIN')) throw new ClubError('FORBIDDEN')
}

/** NAME_FREE: nincs más vendég ilyen névvel a klubban (kis/nagybetű nélkül), különben NAME_TAKEN. */
export async function assertGuestNameFree(clubId: string, name: string, exceptMemberId?: string) {
  const taken = await prisma.clubMember.findFirst({
    where: {
      clubId,
      guestName: { equals: name, mode: 'insensitive' },
      ...(exceptMemberId ? { id: { not: exceptMemberId } } : {}),
    },
    select: { id: true },
  })
  if (taken) throw new ClubError('NAME_TAKEN')
}