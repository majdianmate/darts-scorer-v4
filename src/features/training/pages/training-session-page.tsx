import { PageSpinner } from '#/features/auth/components/page-spinner'
import { SessionView } from '../components/session-view'
import { useActiveTrainingSession } from '../hooks/use-training'
import type { TrainingMode } from '../lib/training'

/** Élő edzés: ha van félbehagyott az adott módban, onnan folytatja. */
export function TrainingSessionPage({ mode }: { mode: TrainingMode }) {
  const { data, isPending, error } = useActiveTrainingSession(mode)
  if (isPending) return <PageSpinner />
  if (error)
    return (
      <p className="p-6 text-center font-black text-destructive">
        {error.message}
      </p>
    )
  return <SessionView mode={mode} resume={data} />
}
