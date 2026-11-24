import { createFileRoute } from '@tanstack/react-router'
import { MatchPage } from '#/features/matches/pages/match-page'

export const Route = createFileRoute('/_authenticated/matches/$matchId')({
  component: function MatchRoute() {
    const { matchId } = Route.useParams()
    return <MatchPage matchId={matchId} />
  },
})