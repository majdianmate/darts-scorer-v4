import type { Club, ClubMember } from '../types/club.types'
import { rank } from './permissions'

/** Megjelenített név: becenév, különben név, különben a vendég neve. */
export const memberName = (m: ClubMember) => m.user?.displayName ?? m.user?.name ?? m.guestName ?? ''

/** Az elfogadott tagok: vezető elöl, rang szerint csökkenően, azon belül belépés szerint. */
export const acceptedMembers = (club: Club) =>
  club.members
    .filter((m) => m.status === 'ACCEPTED')
    .sort((a, b) => rank(b.role) - rank(a.role) || a.joinedAt.getTime() - b.joinedAt.getTime())

/** Az első n elfogadott tag (kártya-előnézethez). */
export const topMembers = (club: Club, n = 5) => acceptedMembers(club).slice(0, n)