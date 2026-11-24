import { z } from 'zod'

// ═══ Közös mezők: egyszer definiálva, minden séma ezeket használja ═══
export const id = z.string().uuid()
export const ids = z.array(id)

/** Klub neve: 1–40 karakter (az adatbázis CHECK-je is ennyi). */
export const clubName = z.string().trim().min(1).max(40)
/** Squad / vendég neve: 1–30 karakter. */
export const smallName = z.string().trim().min(1).max(30)

export const color = z.string().regex(/^#[0-9A-Fa-f]{6}$/)

/** null = nincs ikon. Hívási helyen: .optional() = nem változik. */
export const icon = z.string().trim().max(60).nullable()

/** A banner a saját storage bucketünk publikus URL-je (max 500 karakter). null = nincs banner. */
export const banner = z
  .string()
  .max(500)
  .url()
  .refine((u) => u.includes('/storage/v1/object/public/club-banners/'))
  .nullable()

// ═══ Műveletek sémái: a service-ek `.validator(...)`-ja innen jön ═══
const clubId = z.object({ clubId: id })
const memberAndClub = z.object({ memberId: id, clubId: id })
const memberOnly = z.object({ memberId: id })
const squadAndMember = z.object({ squadId: id, memberId: id })

// ── Klub ──
export const createClubSchema = z.object({
  name: clubName,
  color,
  icon: icon.optional(),
  banner: banner.optional(),
  userIds: ids.default([]), // a meghívottak, üres is lehet
})
export const updateClubSchema = z.object({
  clubId: id,
  name: clubName.optional(),
  color: color.optional(),
  icon: icon.optional(), // undefined = marad, null = törlés
  banner: banner.optional(),
})
export const deleteClubSchema = clubId
export const leaveClubSchema = clubId
export const getClubSchema = clubId

// ── Tagok ──
export const getMembersSchema = clubId
export const inviteMemberSchema = z.object({ userId: id, clubId: id })
export const removeMemberSchema = memberAndClub
export const promoteMemberSchema = memberAndClub
export const demoteMemberSchema = memberAndClub
export const transferLeadershipSchema = memberAndClub

// ── Meghívók ──
export const getClubInvitesSchema = clubId
export const acceptClubInviteSchema = memberOnly
export const rejectClubInviteSchema = memberOnly
export const withdrawClubInviteSchema = memberOnly

// ── Squadok ──
export const getSquadsSchema = clubId
export const createSquadSchema = z.object({
  clubId: id,
  name: smallName,
  color: color.optional(),
  icon: icon.optional(),
  memberIds: ids.default([]),
})
export const updateSquadSchema = z.object({
  squadId: id,
  name: smallName.optional(),
  color: color.optional(),
  icon: icon.optional(),
  memberIds: ids.optional(), // a teljes új tagság
})
export const removeSquadSchema = z.object({ squadId: id })
export const addMemberToSquadSchema = squadAndMember
export const removeMemberFromSquadSchema = squadAndMember

// ── Vendégek ──
export const addGuestSchema = z.object({ clubId: id, name: smallName })
export const updateGuestSchema = z.object({ memberId: id, name: smallName })
export const removeGuestSchema = memberOnly
export const claimGuestSchema = z.object({ joinCode: z.string().trim().min(1).max(40) })

// ── Keresés ──
export const searchUsersSchema = z.object({ term: z.string().trim().max(80), clubId: id.optional() })

