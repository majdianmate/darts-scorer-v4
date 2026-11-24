import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '#/features/clubs/errors/club-error'
import { matchKeys } from '../lib/query-keys'
import type { UpdateMatchSettingsInput } from '../schemas/match-update.schemas'
import { updateMatchSettings } from '../services/update-match-settings.service'

export function useUpdateMatchSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: UpdateMatchSettingsInput) => {
      try {
        return await updateMatchSettings({ data: input })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: (_r, input) => {
      qc.invalidateQueries({ queryKey: matchKeys.detail(input.matchId) })
      qc.invalidateQueries({ queryKey: matchKeys.all })
    },
  })
}