import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { PredictionError } from '../errors/prediction-error'
import type { CheckoutRecords } from '../lib/checkout/types'
import type { PredictionUser, WinRecords } from '../lib/types'
import type { SimRecords } from '../lib/sim/types'
import { getCheckoutRecords, getSimulationRecords, getWinRecords, listPredictionUsers } from '../services/prediction.service'

/** Az összes felhasználó a meccsszámukkal (az oldal bal oldali listája). */
export const usePredictionUsers = () =>
  useQuery<PredictionUser[], PredictionError>({
    queryKey: ['predictions', 'users'],
    queryFn: async () => {
      try {
        return await listPredictionUsers()
      } catch (e) {
        throw PredictionError.from(e)
      }
    },
    staleTime: 60_000,
  })

/** A kijelölt játékosok mérlege. A kijelölés sorrendje nem számít a kulcsban; kijelölés közben az előző adat látszik, amíg az új megjön. */
export const useWinRecords = (userIds: string[], lastMatches: number, startingScore: number | null) =>
  useQuery<WinRecords, PredictionError>({
    queryKey: ['predictions', 'win-records', [...userIds].sort().join(','), lastMatches, startingScore],
    queryFn: async () => {
      try {
        return await getWinRecords({ data: { userIds, lastMatches, startingScore } })
      } catch (e) {
        throw PredictionError.from(e)
      }
    },
    enabled: userIds.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  })

/** A kijelölt játékosok kiszálló-története. */
export const useCheckoutRecords = (userIds: string[], lastMatches: number, startingScore: number | null, outMode: 'DOUBLE' | 'STRAIGHT' | 'MASTER') =>
  useQuery<CheckoutRecords, PredictionError>({
    queryKey: ['predictions', 'checkout-records', [...userIds].sort().join(','), lastMatches, startingScore, outMode],
    queryFn: async () => {
      try {
        return await getCheckoutRecords({ data: { userIds, lastMatches, startingScore, outMode } })
      } catch (e) {
        throw PredictionError.from(e)
      }
    },
    enabled: userIds.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  })

/** A kijelölt játékosok kör szintű története a meccs-szimulációhoz. */
export const useSimulationRecords = (userIds: string[], lastMatches: number, startingScore: number | null) =>
  useQuery<SimRecords, PredictionError>({
    queryKey: ['predictions', 'simulation-records', [...userIds].sort().join(','), lastMatches, startingScore],
    queryFn: async () => {
      try {
        return await getSimulationRecords({ data: { userIds, lastMatches, startingScore } })
      } catch (e) {
        throw PredictionError.from(e)
      }
    },
    enabled: userIds.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  })
