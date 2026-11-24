import type { Prisma, ClubRole } from "#/generated/prisma/client"

// ── User (csak nyilvános mezők, e-mail soha) ─────────────────────────
export const userPublicSelect = { id: true, name: true, displayName: true, username: true, image: true, elo: true } satisfies Prisma.UserSelect
export type User = Prisma.UserGetPayload<{ select: typeof userPublicSelect }>

// ── Prisma lekérdezés-alakok (egyszer definiálva, a típusok ezekből jönnek) ─
export const memberInclude = {
  user: { select: userPublicSelect },
  invitedBy: { select: userPublicSelect },
} satisfies Prisma.ClubMemberInclude

export const squadInclude = {
  createdBy: { select: userPublicSelect },
  updatedBy: { select: userPublicSelect },
  members: { select: { clubMemberId: true } },
  _count: { select: { members: true }}
} satisfies Prisma.ClubSquadInclude

export const clubArgs = {
  include: {
    createdBy: { select: userPublicSelect },
    updatedBy: { select: userPublicSelect },
    members: { include: memberInclude, orderBy: { createdAt: 'asc' } },
    squads: { include: squadInclude, orderBy: { createdAt: 'asc' } },
    _count: { select: { members: { where: { status: 'ACCEPTED' } }, squads: true } },
  },
} satisfies Prisma.ClubDefaultArgs

type MemberRow = Prisma.ClubMemberGetPayload<{ include: typeof memberInclude }>
type SquadRow = Prisma.ClubSquadGetPayload<{ include: typeof squadInclude }>
type ClubRow = Prisma.ClubGetPayload<typeof clubArgs>

// ── Club ─────────────────────────────────────────────────────────────
type DbClub = Prisma.ClubUncheckedCreateInput
export type ClubInit = {
  name: DbClub['name']
  color: NonNullable<DbClub['color']>
  banner: DbClub['banner']
  icon: DbClub['icon']
  createdById: NonNullable<DbClub['createdById']>
  userIdsToInvite: string[]
  // createdAt: automatikus
}

export type Club = Omit<ClubRow, 'createdBy' | 'updatedBy' | 'members' | 'squads' | '_count'> & {
  createdByUser: User | null
  updatedByUser: User | null
  members: ClubMember[]
  squads: Squad[]
  _memberCount: number
  _squadCount: number
}

/** A klub + az én rangom benne (a klublista ezt kapja). */
export type MyClub = Club & { myRole: ClubRole; myMemberId: string }
export type { ClubRole }

// ── ClubMember ───────────────────────────────────────────────────────
type DbMember = Prisma.ClubMemberUncheckedCreateInput
export type ClubMemberInit = {
  clubId: DbMember['clubId']
  userId: string
  invitedById: NonNullable<DbMember['invitedById']>
  // invitedAt: automatikus (createdAt)
}

export type ClubMember = Omit<MemberRow, 'user' | 'invitedBy' | 'createdAt' | 'updatedAt' | 'createdById'> & {
  user: User | null              // vendégnél null (a neve a guestName-ben)
  invitedByUser: User | null
  joinedAt: Date                 // = createdAt
}

// ── Squad ────────────────────────────────────────────────────────────
type DbSquad = Prisma.ClubSquadUncheckedCreateInput
export type SquadInit = {
  name: DbSquad['name']
  color: NonNullable<DbSquad['color']>
  icon: DbSquad['icon']
  createdById: NonNullable<DbSquad['createdById']>
  memberIdsToAdd: string[]       // user id-k (a szerver alakítja át klubtag-id-ra)
}

export type Squad = Omit<SquadRow, 'createdBy' | 'updatedBy' | 'members' | '_count'> & {
  createdByUser: User | null
  updatedByUser: User | null
  members: string[]              // klubtag id-k (ClubMember.id)
  _memberCount: number
}

// ── Leképezők: DB sor → a fenti típusok (a fordító ellenőrzi, ha kihagysz valamit) ──
export const toClubMember = ({ user, invitedBy, createdAt, updatedAt: _u, createdById: _c, ...rest }: MemberRow): ClubMember =>
  ({ ...rest, user, invitedByUser: invitedBy, joinedAt: createdAt })

export const toSquad = ({ createdBy, updatedBy, members, _count, ...rest }: SquadRow): Squad => ({
    ...rest,
    createdByUser: createdBy,
    updatedByUser: updatedBy,
    members: members.map((m) => m.clubMemberId),
    _memberCount: _count.members,
  })

export const toClub = ({ createdBy, updatedBy, members, squads, _count, ...rest }: ClubRow): Club => ({
  ...rest,
  createdByUser: createdBy,
  updatedByUser: updatedBy,
  members: members.map(toClubMember),
  squads: squads.map(toSquad),
  _memberCount: _count.members,
  _squadCount: _count.squads,
})

/** Globális keresés találata (meghíváshoz). */
export interface ClubUserHit { id: string; name: string; displayName: string; username: string; image: string | null; isFriend: boolean }

export interface NewGuest { memberId: string; joinCode: string }

export interface CreateClubInput {
  name: string
  color: string
  banner?: File | null
  /** Meghívandó felhasználók id-i (barát vagy keresésből választott bárki) */
  userIds?: string[]
  guestNames?: string[]
}

export interface CreateClubResult {
  clubId: string
  /** A klub létrejött, de a banner feltöltése nem sikerült. */
  bannerFailed: boolean
  /** A feltöltési hiba üzenete (pl. hiányzó bucket vagy policy). */
  bannerError?: string
  /** Azok a vendégnevek, amiket nem sikerült felvenni. */
  failedGuests: string[]
}

/** Részleges módosítás: csak a megadott mezők változnak. banner: File = csere, null = törlés. */
export interface UpdateClubInput {
  id: string
  name?: string
  color?: string
  banner?: File | null
}

export type { ClubErrorCode } from '../errors/club-error-codes'
// ── Meghívók (Prisma lekérdezés-alakokból) ───────────────────────────
/** Nekem küldött, függő meghívó (Invites → Incoming). id = az elfogadáshoz/elutasításhoz. */
export const incomingInviteSelect = {
  id: true,
  clubId: true,
  createdAt: true,
  club: {
    select: {
      id: true,
      name: true,
      banner: true,
      icon: true,
      color: true,
      _count: { select: { members: { where: { status: 'ACCEPTED' } } } },
    },
  },
  invitedBy: { select: userPublicSelect },
} satisfies Prisma.ClubMemberSelect
export type IncomingInvite = Prisma.ClubMemberGetPayload<{ select: typeof incomingInviteSelect }>

/** Általam küldött, még függő meghívó (Invites → Sent). */
export const sentInviteSelect = {
  id: true,
  clubId: true,
  createdAt: true,
  club: { select: { id: true, name: true } },
  user: { select: userPublicSelect },
} satisfies Prisma.ClubMemberSelect
export type SentInvite = Prisma.ClubMemberGetPayload<{ select: typeof sentInviteSelect }>

export const SQUAD_ICONS = ['dart', 'bullseye', 'crown', 'flame', 'bolt', 'skull', 'star', 'shield', 'trophy', 'target', 'rocket', 'ghost'] as const
export type SquadIcon = (typeof SQUAD_ICONS)[number]

export interface ClubSquad {
  id: string
  clubId: string
  name: string
  icon: SquadIcon | null
  color: string
  /** ClubMember.memberId értékek */
  memberIds: string[]
}