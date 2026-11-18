import { supabase } from '#/lib/supabase'
import { mapClubError, toClubError } from '../errors'
import { SQUAD_ICONS } from '../types/club.types'
import type {
  Club, ClubInvite, ClubMember, ClubUserHit, ClubRole, ClubSquad, CreateClubInput, CreateClubResult, NewGuest, PendingClubInvite,
  SentClubInvite, SquadIcon, SquadInput, UpdateClubInput, UpdateSquadInput,
} from '../types/club.types'
import { assertBannerFile, removeBannerFile, removeOldBanners, uploadBanner } from './banner.service'

// Minden művelet egy SQL függvény (lásd clubs.sql): a szabályokat az adatbázis kényszeríti ki.
async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw mapClubError(error)
  return data as T
}

// ── Sor → modell leképezések ────────────────────────────
const toIcon = (v: string | null): SquadIcon | null => ((SQUAD_ICONS as readonly string[]).includes(v ?? '') ? (v as SquadIcon) : null)

interface ClubRow {
  id: string; name: string; banner: string | null; icon: string | null; color: string
  my_role: ClubRole; my_member_id: string; member_count: number; squad_count: number
  created_at: string; updated_at: string
  member_previews: { member_id: string; name: string; image: string | null; is_guest: boolean }[]
  squads: { id: string; name: string; icon: string | null; color: string }[]
}
const toClub = (r: ClubRow): Club => ({
  id: r.id, name: r.name, banner: r.banner, icon: r.icon, color: r.color,
  myRole: r.my_role, myMemberId: r.my_member_id, memberCount: r.member_count, squadCount: r.squad_count,
  memberPreviews: r.member_previews.map((m) => ({ memberId: m.member_id, name: m.name, image: m.image, isGuest: m.is_guest })),
  squads: r.squads.map((s) => ({ id: s.id, name: s.name, icon: toIcon(s.icon), color: s.color })),
  createdAt: new Date(r.created_at), updatedAt: new Date(r.updated_at),
})

interface MemberRow {
  member_id: string; user_id: string | null; role: ClubRole; is_guest: boolean; name: string; username: string | null
  image: string | null; join_code: string | null; squad_ids: string[]; created_at: string
}
const toMember = (r: MemberRow): ClubMember => ({
  memberId: r.member_id, userId: r.user_id, role: r.role, isGuest: r.is_guest, name: r.name, username: r.username,
  image: r.image, joinCode: r.join_code, squadIds: r.squad_ids, joinedAt: new Date(r.created_at),
})

interface SquadRow { id: string; club_id: string; name: string; icon: string | null; color: string; member_ids: string[]; created_at: string }
const toSquad = (r: SquadRow): ClubSquad => ({
  id: r.id, clubId: r.club_id, name: r.name, icon: toIcon(r.icon), color: r.color, memberIds: r.member_ids, createdAt: new Date(r.created_at),
})

// ── Klubok ──────────────────────────────────────────────
export const listClubs = async () => (await rpc<ClubRow[]>('get_clubs')).map(toClub)
export async function getClub(id: string): Promise<Club> {
  const rows = await rpc<ClubRow[]>('get_club', { p_id: id })
  if (!rows[0]) throw mapClubError({ message: 'NOT_FOUND' })
  return toClub(rows[0])
}
/** Globális keresés (min. 3 karakter): a barátok elöl, a letiltottak és (clubId esetén) a klub tagjai/meghívottjai nélkül. */
export async function searchClubUsers(term: string, clubId?: string): Promise<ClubUserHit[]> {
  const rows = await rpc<{ id: string; name: string; display_name: string; username: string; image: string | null; is_friend: boolean }[]>(
    'club_user_search', { p_term: term, p_club_id: clubId ?? null })
  return rows.map((r) => ({ id: r.id, name: r.name, displayName: r.display_name, username: r.username, image: r.image, isFriend: r.is_friend }))
}
export const deleteClub = (clubId: string) => rpc<void>('delete_club', { p_club_id: clubId })
export const leaveClub = (clubId: string) => rpc<void>('leave_club', { p_club_id: clubId })

/**
 * Létrehozás: klub (+ meghívott barátok) → vendégek → banner. A banner és a vendégek hibája nem
 * dobja vissza a klubot: az eredményben jelezzük, mi nem sikerült.
 */
export async function createClub(input: CreateClubInput): Promise<CreateClubResult> {
  if (input.banner) assertBannerFile(input.banner) // hiba esetén még semmi nem jött létre
  const clubId = await rpc<string>('create_club', {
    p_name: input.name, p_banner: null, p_icon: null, p_color: input.color, p_user_ids: input.userIds ?? [],
  })

  const failedGuests: string[] = []
  for (const name of new Set((input.guestNames ?? []).map((n) => n.trim()).filter(Boolean))) {
    try { await addGuest(name, clubId) } catch { failedGuests.push(name) }
  }

  let bannerFailed = false
  let bannerError: string | undefined
  if (input.banner) {
    try {
      const banner = await uploadBanner(clubId, input.banner)
      await rpc<void>('update_club', { p_club: { id: clubId, banner: banner.url } })
    } catch (e) { console.error('[clubs] banner upload failed', e); bannerFailed = true; bannerError = e instanceof Error ? e.message : String(e) }
  }
  return { clubId, bannerFailed, bannerError, failedGuests }
}

/** Szerkesztés: csak a megadott mezők változnak. banner: File = csere, null = törlés, undefined = marad. */
export async function updateClub(input: UpdateClubInput): Promise<void> {
  const patch: Record<string, unknown> = { id: input.id }
  if (input.name !== undefined) patch.name = input.name
  if (input.color !== undefined) patch.color = input.color

  let uploaded: Awaited<ReturnType<typeof uploadBanner>> | null = null
  if (input.banner instanceof File) {
    uploaded = await uploadBanner(input.id, input.banner)
    patch.banner = uploaded.url
  } else if (input.banner === null) {
    patch.banner = null
  }

  try {
    await rpc<void>('update_club', { p_club: patch })
  } catch (e) {
    if (uploaded) await removeBannerFile(uploaded.path).catch(() => {}) // ne maradjon árva fájl
    throw toClubError(e)
  }
  if (input.banner !== undefined) await removeOldBanners(input.id, uploaded?.fileName).catch(() => {})
}

// ── Tagok ───────────────────────────────────────────────
export const listMembers = async (clubId: string) => (await rpc<MemberRow[]>('get_members_from_club', { p_club_id: clubId })).map(toMember)
/** A másik felhasználó meghívása (csak barát). A tag-sor azonosítóját adja vissza. */
export const inviteMember = (userId: string, clubId: string) => rpc<string>('invite_member_to_club', { p_user_id: userId, p_club_id: clubId })
export const removeMember = (memberId: string, clubId: string) => rpc<void>('remove_member_from_club', { p_member_id: memberId, p_club_id: clubId })
export const promoteToCaptain = (memberId: string, clubId: string) => rpc<void>('promote_member_to_captain', { p_member_id: memberId, p_club_id: clubId })
export const demoteFromCaptain = (memberId: string, clubId: string) => rpc<void>('demote_member_from_captain', { p_member_id: memberId, p_club_id: clubId })
export const transferLeadership = (memberId: string, clubId: string) => rpc<void>('transfer_leadership', { p_member_id: memberId, p_club_id: clubId })

// ── Meghívók ────────────────────────────────────────────
export async function listIncomingInvites(): Promise<ClubInvite[]> {
  const rows = await rpc<{
    member_id: string; club_id: string; club_name: string; club_banner: string | null; club_icon: string | null; club_color: string
    member_count: number; invited_by_id: string | null; invited_by_name: string | null; invited_by_username: string | null
    invited_by_image: string | null; created_at: string
  }[]>('get_incoming_club_invites')
  return rows.map((r) => ({
    memberId: r.member_id, clubId: r.club_id, clubName: r.club_name, clubBanner: r.club_banner, clubIcon: r.club_icon,
    clubColor: r.club_color, memberCount: r.member_count, invitedById: r.invited_by_id, invitedByName: r.invited_by_name,
    invitedByUsername: r.invited_by_username, invitedByImage: r.invited_by_image, createdAt: new Date(r.created_at),
  }))
}
export async function listSentInvites(): Promise<SentClubInvite[]> {
  const rows = await rpc<{
    member_id: string; club_id: string; club_name: string; user_id: string; name: string; username: string; image: string | null; created_at: string
  }[]>('get_sent_club_invites')
  return rows.map((r) => ({
    memberId: r.member_id, clubId: r.club_id, clubName: r.club_name, userId: r.user_id, name: r.name, username: r.username,
    image: r.image, createdAt: new Date(r.created_at),
  }))
}
export async function listClubInvites(clubId: string): Promise<PendingClubInvite[]> {
  const rows = await rpc<{
    member_id: string; user_id: string; name: string; username: string; image: string | null
    invited_by_id: string | null; invited_by_name: string | null; can_withdraw: boolean; created_at: string
  }[]>('get_club_invites', { p_club_id: clubId })
  return rows.map((r) => ({
    memberId: r.member_id, userId: r.user_id, name: r.name, username: r.username, image: r.image, invitedById: r.invited_by_id,
    invitedByName: r.invited_by_name, canWithdraw: r.can_withdraw, createdAt: new Date(r.created_at),
  }))
}
/** Elfogadás: a klub azonosítóját adja vissza (a navigációhoz). */
export const acceptInvite = (memberId: string) => rpc<string>('accept_club_invite', { p_member_id: memberId })
export const rejectInvite = (memberId: string) => rpc<void>('reject_club_invite', { p_member_id: memberId })
export const withdrawInvite = (memberId: string) => rpc<void>('withdraw_club_invite', { p_member_id: memberId })

// ── Csapatok ────────────────────────────────────────────
export const listSquads = async (clubId: string) => (await rpc<SquadRow[]>('get_squads', { p_club_id: clubId })).map(toSquad)
export const createSquad = (clubId: string, input: SquadInput) =>
  rpc<string>('create_squad', { p_club_id: clubId, p_name: input.name, p_icon: input.icon, p_color: input.color, p_member_ids: input.memberIds })
export const removeSquad = (squadId: string) => rpc<void>('remove_squad', { p_squad_id: squadId })
/** Részleges módosítás; a memberIds a csapat teljes új tagsága. */
export function updateSquad(input: UpdateSquadInput) {
  const patch: Record<string, unknown> = { id: input.id }
  if (input.name !== undefined) patch.name = input.name
  if (input.color !== undefined) patch.color = input.color
  if (input.icon !== undefined) patch.icon = input.icon
  if (input.memberIds !== undefined) patch.member_ids = input.memberIds
  return rpc<void>('update_squad', { p_squad: patch })
}
export const addMemberToSquad = (memberId: string, squadId: string) => rpc<void>('add_member_to_squad', { p_member_id: memberId, p_squad_id: squadId })
export const removeMemberFromSquad = (memberId: string, squadId: string) => rpc<void>('remove_member_from_squad', { p_member_id: memberId, p_squad_id: squadId })

// ── Vendégek ────────────────────────────────────────────
export async function addGuest(name: string, clubId: string): Promise<NewGuest> {
  const rows = await rpc<{ member_id: string; join_code: string }[]>('add_guest', { p_name: name, p_club_id: clubId })
  return { memberId: rows[0]!.member_id, joinCode: rows[0]!.join_code }
}
export const removeGuest = (memberId: string) => rpc<void>('remove_guest', { p_member_id: memberId })
export const updateGuest = (memberId: string, name: string) => rpc<void>('update_guest', { p_guest: { id: memberId, name } })
/** Regisztráció után: a belépőkóddal a vendég adatai a fiókodhoz kötődnek. A klub azonosítóját adja vissza. */
export const claimGuest = (joinCode: string) => rpc<string>('claim_guest', { p_join_code: joinCode })
