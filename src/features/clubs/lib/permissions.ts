import type { ClubRole } from '../types/club.types'

/** Az egyetlen igazságforrás a jogosultságokra; a UI ebből dönt (zárolt gombok), a szabályokat az adatbázis is kikényszeríti. */
const RANK: Record<ClubRole, number> = { GUEST: 0, MEMBER: 1, CAPTAIN: 2, LEADER: 3 }
export const rank = (role: ClubRole) => RANK[role]

export const canEditClub = (me: ClubRole) => rank(me) >= RANK.CAPTAIN
export const canDeleteClub = (me: ClubRole) => me === 'LEADER'
export const canLeaveClub = (me: ClubRole) => me !== 'LEADER'
/** Csak magasabb rangú, legalább kapitány rúghat ki valakit. */
export const canKick = (me: ClubRole, target: ClubRole) => rank(me) >= RANK.CAPTAIN && rank(me) > rank(target)
/** Kapitánnyá léptetés, lefokozás, vezetés-átadás: csak a vezető. */
export const canChangeRoles = (me: ClubRole) => me === 'LEADER'
/** Meghívót a küldője, a kapitány vagy a vezető vonhat vissza. */
export const canWithdrawInvite = (me: ClubRole, invitedByMe: boolean) => invitedByMe || rank(me) >= RANK.CAPTAIN
/** Vendéget a felvevője vagy kapitány/vezető kezelhet (törlés, átnevezés). */
export const canManageGuest = (me: ClubRole, createdByMe: boolean) => createdByMe || rank(me) >= RANK.CAPTAIN

/** Vendég nem tud semmit: a meghívás, csapatok, meccs stb. legalább MEMBER-t igényel. */
export const isRealMember = (me: ClubRole) => rank(me) >= RANK.MEMBER
export const canSeeJoinCode = (me: ClubRole, createdByMe: boolean) => createdByMe || rank(me) >= RANK.CAPTAIN
