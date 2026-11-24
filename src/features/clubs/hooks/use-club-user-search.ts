import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { clubKeys } from '../lib/query-keys'
import { searchUsers } from '../services/search-users.service'
import { ClubError } from '../errors/club-error'

/** Globális játékos-keresés meghíváshoz: 3 karakter alatt nem kérdez. */
export function useClubUserSearch(term: string, clubId?: string) {
  return useQuery({
    queryKey: clubKeys.search(term, clubId),
    queryFn: async () => {
      try {
        return await searchUsers({ data: { term, clubId } })
      } catch (e) {
        throw new ClubError('UNKNOWN')
      }
    },
    enabled: term.trim().length >= 3,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  })
}