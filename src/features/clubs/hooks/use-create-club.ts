import { useMutation, useQueryClient } from '@tanstack/react-query'
import { clubKeys } from '../lib/query-keys'
import { setupClub } from '../services/setup-club.service'
import type { CreateClubInput, CreateClubResult } from '../types/club.types'
import { ClubError } from '../errors/club-error'

export function useCreateClub() {
  const queryClient = useQueryClient()

  return useMutation<CreateClubResult, ClubError, CreateClubInput>({
    mutationFn: async (input) => {
      try {
        return await setupClub(input)
      } catch (e) {
        throw new ClubError('UNKNOWN')
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}