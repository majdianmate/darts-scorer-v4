import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { friendKeys } from '../lib/query-keys'
import { listBlocked, listFriends, listIncoming, listOutgoing, searchUsers } from '../services/friends.service'

export const friendsQueryOptions = queryOptions({ queryKey: friendKeys.list, queryFn: listFriends })
// A bejövő kérések számát a gomb mutatja, ezért időnként frissítjük.
export const incomingQueryOptions = queryOptions({ queryKey: friendKeys.incoming, queryFn: listIncoming, refetchInterval: 30_000 })
export const outgoingQueryOptions = queryOptions({ queryKey: friendKeys.outgoing, queryFn: listOutgoing })
export const blockedQueryOptions = queryOptions({ queryKey: friendKeys.blocked, queryFn: listBlocked })
export const searchQueryOptions = (term: string) =>
  queryOptions({ queryKey: friendKeys.search(term), queryFn: () => searchUsers(term), placeholderData: keepPreviousData })
