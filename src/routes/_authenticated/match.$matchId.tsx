import { createFileRoute } from '@tanstack/react-router'
import { MatchPage } from '#/features/match/pages/match-page'

/** /match/<meccs id> */
export const Route = createFileRoute('/_authenticated/match/$matchId')({
  component: MatchRoute,
})

function MatchRoute() {
  const { matchId } = Route.useParams()
  return <MatchPage matchId={matchId} />
}