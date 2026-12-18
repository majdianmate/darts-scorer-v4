import { createFileRoute } from '@tanstack/react-router'
import { TrainingDetailPage } from '#/features/training/pages/training-detail-page'

/** /training/sessions/<id>?done=1 (done: épp most fejeződött be) */
export const Route = createFileRoute(
  '/_authenticated/training/sessions/$sessionId',
)({
  validateSearch: (s: Record<string, unknown>): { done?: number } =>
    s.done === 1 || s.done === '1' ? { done: 1 } : {},
  component: SessionRoute,
})

function SessionRoute() {
  const { sessionId } = Route.useParams()
  const { done } = Route.useSearch()
  return <TrainingDetailPage sessionId={sessionId} fresh={done === 1} />
}
