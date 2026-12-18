import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { TrainingError } from '../errors/training-error'
import { trainingKeys } from '../lib/query-keys'
import type { TrainingMode, TrainingSession } from '../lib/training'
import type { TrainingHome } from '../server/training-db'
import {
  deleteTrainingSession,
  finishTrainingSession,
  getActiveTrainingSession,
  getTrainingHome,
  getTrainingSession,
  saveTrainingRound,
  undoTrainingRound,
} from '../services/training.service'

const wrap = async <T>(run: () => Promise<T>): Promise<T> => {
  try {
    return await run()
  } catch (e) {
    throw TrainingError.from(e)
  }
}

export const useTrainingHome = () =>
  useQuery<TrainingHome, TrainingError>({
    queryKey: trainingKeys.home,
    queryFn: () => wrap(() => getTrainingHome()),
    staleTime: 10_000,
  })

export const useTrainingSession = (sessionId: string) =>
  useQuery<TrainingSession, TrainingError>({
    queryKey: trainingKeys.session(sessionId),
    queryFn: () => wrap(() => getTrainingSession({ data: { sessionId } })),
    staleTime: 60_000,
  })

/** A félbehagyott edzés: csak betöltéskor kell (utána a lap állapota az igazság). */
export const useActiveTrainingSession = (mode: TrainingMode) =>
  useQuery<TrainingSession | null, TrainingError>({
    queryKey: trainingKeys.active(mode),
    queryFn: () => wrap(() => getActiveTrainingSession({ data: { mode } })),
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })

/** Nincs optimista frissítés: a kör csak a szerver visszaigazolása után számít. */
export function useSaveRound() {
  const qc = useQueryClient()
  return useMutation<
    Awaited<ReturnType<typeof saveTrainingRound>>,
    TrainingError,
    Parameters<typeof saveTrainingRound>[0]['data']
  >({
    mutationFn: (data) => wrap(() => saveTrainingRound({ data })),
    onSuccess: () => void qc.invalidateQueries({ queryKey: trainingKeys.home }),
  })
}

export function useUndoRound() {
  const qc = useQueryClient()
  return useMutation<
    { ok: true },
    TrainingError,
    { sessionId: string; round: number }
  >({
    mutationFn: (data) => wrap(() => undoTrainingRound({ data })),
    onSuccess: () => void qc.invalidateQueries({ queryKey: trainingKeys.home }),
  })
}

export function useFinishSession() {
  const qc = useQueryClient()
  return useMutation<
    Awaited<ReturnType<typeof finishTrainingSession>>,
    TrainingError,
    string
  >({
    mutationFn: (sessionId) =>
      wrap(() => finishTrainingSession({ data: { sessionId } })),
    onSuccess: (_r, sessionId) => {
      void qc.invalidateQueries({ queryKey: trainingKeys.home })
      void qc.invalidateQueries({ queryKey: trainingKeys.session(sessionId) })
    },
  })
}

export function useDeleteSession() {
  const qc = useQueryClient()
  return useMutation<{ ok: true }, TrainingError, string>({
    mutationFn: (sessionId) =>
      wrap(() => deleteTrainingSession({ data: { sessionId } })),
    onSuccess: () => void qc.invalidateQueries({ queryKey: trainingKeys.all }),
  })
}
