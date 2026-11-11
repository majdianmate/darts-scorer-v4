import { useQuery } from '@tanstack/react-query'
import { blockedQueryOptions, friendsQueryOptions, incomingQueryOptions, outgoingQueryOptions, searchQueryOptions } from '../queries/friends.queries'

export const useFriends = () => useQuery(friendsQueryOptions)
export const useIncomingRequests = () => useQuery(incomingQueryOptions)
export const useOutgoingRequests = () => useQuery(outgoingQueryOptions)
export const useBlockedUsers = () => useQuery(blockedQueryOptions)

/** Keresés: 3 karakter alatt nem kérdez. */
export const useUserSearch = (term: string) => useQuery({ ...searchQueryOptions(term), enabled: term.length >= 3 })
