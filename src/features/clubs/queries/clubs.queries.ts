import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { clubKeys } from '../lib/query-keys'
import { getClub, listClubInvites, listClubs, listIncomingInvites, listMembers, listSentInvites, listSquads, searchClubUsers } from '../services/clubs.service'

export const clubsQueryOptions = queryOptions({ queryKey: clubKeys.list, queryFn: listClubs })
export const clubQueryOptions = (id: string) => queryOptions({ queryKey: clubKeys.detail(id), queryFn: () => getClub(id) })
export const membersQueryOptions = (id: string) => queryOptions({ queryKey: clubKeys.members(id), queryFn: () => listMembers(id) })
export const squadsQueryOptions = (id: string) => queryOptions({ queryKey: clubKeys.squads(id), queryFn: () => listSquads(id) })
export const clubInvitesQueryOptions = (id: string) => queryOptions({ queryKey: clubKeys.invites(id), queryFn: () => listClubInvites(id) })
// A bejövő meghívók számát a gomb és a Sidebar jelvény mutatja, ezért időnként frissítjük.
export const incomingInvitesQueryOptions = queryOptions({ queryKey: clubKeys.incoming, queryFn: listIncomingInvites, refetchInterval: 30_000 })
export const sentInvitesQueryOptions = queryOptions({ queryKey: clubKeys.sent, queryFn: listSentInvites })

export const clubUserSearchQueryOptions = (term: string, clubId?: string) =>
  queryOptions({ queryKey: clubKeys.search(term, clubId), queryFn: () => searchClubUsers(term, clubId), placeholderData: keepPreviousData, staleTime: 15_000 })
