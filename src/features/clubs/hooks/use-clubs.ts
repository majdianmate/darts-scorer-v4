import { useQuery } from '@tanstack/react-query'
import {
  clubInvitesQueryOptions, clubUserSearchQueryOptions, clubQueryOptions, clubsQueryOptions, incomingInvitesQueryOptions, membersQueryOptions,
  sentInvitesQueryOptions, squadsQueryOptions,
} from '../queries/clubs.queries'

export const useClubs = () => useQuery(clubsQueryOptions)
export const useClub = (id: string) => useQuery(clubQueryOptions(id))
export const useClubMembers = (id: string) => useQuery(membersQueryOptions(id))
export const useClubSquads = (id: string) => useQuery(squadsQueryOptions(id))
/** Egy klub függő meghívói (Member Manager → INVITED). */
export const useClubInvites = (id: string) => useQuery(clubInvitesQueryOptions(id))
export const useIncomingClubInvites = () => useQuery(incomingInvitesQueryOptions)
export const useSentClubInvites = () => useQuery(sentInvitesQueryOptions)
/** Globális keresés: 3 karakter alatt nem kérdez. */
export const useClubUserSearch = (term: string, clubId?: string) => useQuery({ ...clubUserSearchQueryOptions(term, clubId), enabled: term.trim().length >= 3 })
