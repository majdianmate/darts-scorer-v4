import { useMutation, useQueryClient } from '@tanstack/react-query'
import { clubKeys } from '../lib/query-keys'
import { editClub } from '../services/edit-club.service'
import type { UpdateClubInput } from '../types/club.types'
import { ClubError } from '../errors/club-error'

export function useUpdateClub() {
  const queryClient = useQueryClient()

  return useMutation<void, ClubError, UpdateClubInput>({
    mutationFn: async (input) => {
      try {
        await editClub(input)
      } catch (e) {
        throw new ClubError('UNKNOWN')
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}