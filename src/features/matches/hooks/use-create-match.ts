import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '#/features/clubs/errors/club-error'
import { matchKeys } from '../lib/query-keys'
import type { CreateMatchInput } from '../schemas/match.schemas'
import { createMatch } from '../services/create-match.service'

export function useCreateMatch() {
  const queryClient = useQueryClient()
  return useMutation<{ id: string }, ClubError, CreateMatchInput>({
    mutationFn: async (input) => {
      try {
        return await createMatch({ data: input })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: matchKeys.all }),
  })
}