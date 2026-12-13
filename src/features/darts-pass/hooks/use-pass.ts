import { useQuery } from '@tanstack/react-query'
import { PassError } from '../errors/pass-error'
import { passKeys } from '../lib/query-keys'
import type { PassId } from '../lib/passes'
import { getPass, type PassState } from '../services/get-pass.service'

/** A saját állás egy passon (szint, prémium, átvett jutalmak, egyenleg). */
export const usePass = (passId: PassId) =>
  useQuery<PassState, PassError>({
    queryKey: passKeys.state(passId),
    queryFn: async () => {
      try {
        return await getPass({ data: { passId } })
      } catch (e) {
        throw PassError.from(e)
      }
    },
    staleTime: 15_000,
  })