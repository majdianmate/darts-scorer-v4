import { createFileRoute } from '@tanstack/react-router'
import { TrainingSessionPage } from '#/features/training/pages/training-session-page'

export const Route = createFileRoute('/_authenticated/training/target')({
  component: () => <TrainingSessionPage mode="TARGET" />,
})
