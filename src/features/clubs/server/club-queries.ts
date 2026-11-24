import type { Prisma, ClubRole } from '#/generated/prisma/client'

/** A tag megjelenített neve: becenév, különben név, különben a vendég neve. */
export const personName = (
  user: { displayName: string | null; name: string } | null,
  guestName: string | null,
) => user?.displayName ?? user?.name ?? guestName ?? ''

const byText = (a: string, b: string) => a.toLowerCase().localeCompare(b.toLowerCase())

/** A klub-kártyához kellő mezők: első 5 tag (rang szerint), squad chipek, számlálók. */
export const clubCardSelect = {
  id: true,
  name: true,
  banner: true,
  icon: true,
  color: true,
  createdAt: true,
  updatedAt: true,
  squads: { select: { id: true, name: true, icon: true, color: true } },
  members: {
    where: { status: 'ACCEPTED' },
    // enum sorrend: GUEST < MEMBER < CAPTAIN < LEADER, a "desc" a vezetővel kezd
    orderBy: [{ role: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }],
    take: 5,
    select: {
      id: true,
      role: true,
      guestName: true,
      user: { select: { displayName: true, name: true, image: true, elo: true } },
    },
  },
  _count: { select: { members: { where: { status: 'ACCEPTED' } }, squads: true } },
} satisfies Prisma.ClubSelect

type ClubCardRow = Prisma.ClubGetPayload<{ select: typeof clubCardSelect }>

export function toClubCard(club: ClubCardRow, mine: { role: ClubRole; memberId: string }) {
  return {
    id: club.id,
    name: club.name,
    banner: club.banner,
    icon: club.icon,
    color: club.color,
    myRole: mine.role,
    myMemberId: mine.memberId,
    memberCount: club._count.members,
    squadCount: club._count.squads,
    memberPreviews: club.members.map((m) => ({
      memberId: m.id,
      name: personName(m.user, m.guestName),
      image: m.user?.image ?? null,
      isGuest: m.role === 'GUEST',
    })),
    squads: [...club.squads].sort((a, b) => byText(a.name, b.name) || a.id.localeCompare(b.id)),
    createdAt: club.createdAt,
    updatedAt: club.updatedAt,
  }
}

export const sortByName = <T extends { name: string; id: string }>(rows: T[]) =>
  [...rows].sort((a, b) => byText(a.name, b.name) || a.id.localeCompare(b.id))