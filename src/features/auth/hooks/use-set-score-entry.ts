import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { meKey, type useMe } from '#/features/matches/hooks/use-me'
import type { ScoreEntryMode } from '../lib/score-entry'
import { setScoreEntry } from '../services/set-score-entry.service'

type Me = NonNullable<ReturnType<typeof useMe>['data']>

export function useSetScoreEntry() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (scoreEntry: ScoreEntryMode) => setScoreEntry({ data: { scoreEntry } }),
    onMutate: async (scoreEntry) => {
      await qc.cancelQueries({ queryKey: meKey })
      const prev = qc.getQueryData<Me>(meKey)
      if (prev) qc.setQueryData<Me>(meKey, { ...prev, scoreEntry })
      return { prev }
    },
    onError: (e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(meKey, ctx.prev)
      toast.error(e.message)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: meKey }),
  })
}