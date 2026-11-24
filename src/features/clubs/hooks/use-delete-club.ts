import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { removeOldBanners } from '../services/banner.service'
import { deleteClub } from '../services/delete-club.service'

/** variables = clubId. Törlés után a banner fájlja is törlődik (best effort), és a klublisták frissülnek. */
export function useDeleteClub() {
  const queryClient = useQueryClient()
  return useMutation<unknown, ClubError, string>({
    mutationFn: async (clubId) => {
      try {
        return await deleteClub({ data: { clubId } })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: (_, clubId) => {
      removeOldBanners(clubId).catch(() => {})
      return queryClient.invalidateQueries({ queryKey: clubKeys.all })
    },
  })
}