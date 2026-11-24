import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { createSquad } from '../services/create-squad.service'

interface Vars { clubId: string; name: string; color?: string; icon?: string | null; memberIds?: string[] }

export function useCreateSquad() {
  const queryClient = useQueryClient()
  return useMutation<{ id: string }, ClubError, Vars>({
    mutationFn: async (vars) => {
      try {
        return await createSquad({ data: vars })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}