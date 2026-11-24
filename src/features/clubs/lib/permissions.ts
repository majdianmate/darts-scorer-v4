import type { ClubRole } from '../types/club.types'

const RANK: Record<ClubRole, number> = { GUEST: 0, MEMBER: 1, CAPTAIN: 2, LEADER: 3 }
export const rank = (role: ClubRole) => RANK[role]

/** A UI ebből dönt (zárolt gombok); a szabályokat a szerver is kikényszeríti. */
export const canEditClub = (me: ClubRole) => rank(me) >= RANK.CAPTAIN
export const canDeleteClub = (me: ClubRole) => me === 'LEADER'
export const canLeaveClub = (me: ClubRole) => me !== 'LEADER'

/** Kirúgni legalább kapitány tud, és csak nálad alacsonyabb rangút. */
export const canKick = (me: ClubRole, target: ClubRole) => rank(me) >= RANK.CAPTAIN && rank(me) > rank(target)

/** Meghívás, vendég felvétele: legalább MEMBER. */
export const isRealMember = (me: ClubRole) => rank(me) >= RANK.MEMBER

/** Vendéget a felvevője vagy kapitány/vezető kezelhet. */
export const canManageGuest = (me: ClubRole, createdByMe: boolean) => createdByMe || rank(me) >= RANK.CAPTAIN

/** Meghívót a küldője, a kapitány vagy a vezető vonhat vissza. */
export const canWithdrawInvite = (me: ClubRole, invitedByMe: boolean) => invitedByMe || rank(me) >= RANK.CAPTAIN