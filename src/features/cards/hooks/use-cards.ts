import { useQuery } from '@tanstack/react-query'
import { CardError } from '../errors/card-error'
import type { OwnedCard } from '../lib/checkout-cards'
import { cardKeys } from '../lib/query-keys'
import { getCards } from '../services/get-cards.service'

/** A saját kiszálló kártyák. Kör mentésekor (értesítés) és fókuszra frissül. */
export const useCards = () =>
  useQuery<OwnedCard[], CardError>({
    queryKey: cardKeys.mine,
    queryFn: async () => {
      try {
        return await getCards()
      } catch (e) {
        throw CardError.from(e)
      }
    },
    staleTime: 15_000,
  })