import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import { matchKeys } from '../lib/query-keys'
import type { UpdateMatchInput } from '../schemas/update-match.schema'
import { updateMatchSettings } from '../services/update-match-settings.service'

/** A futó meccs beállításainak és csapat-kinézetének mentése; utána a meccs újratöltődik (a beállítások nem a körökből jönnek). */
export function useUpdateMatchSettings(matchId: string) {
  const qc = useQueryClient()
  return useMutation<{ id: string }, MatchError, UpdateMatchInput>({
    mutationFn: async (input) => {
      try {
        return await updateMatchSettings({ data: input })
      } catch (e) {
        throw MatchError.from(e)
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: matchKeys.detail(matchId) }),
  })
}