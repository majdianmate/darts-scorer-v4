import { createFileRoute } from '@tanstack/react-router'
import { TrainingPage } from '#/features/training/pages/training-page'

export const Route = createFileRoute('/_authenticated/training/')({
  component: TrainingPage,
})
