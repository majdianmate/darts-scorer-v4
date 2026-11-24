import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { ClubPage } from '#/features/clubs/pages/club-page'
import { ClubMatches } from '#/features/matches/components/club-matches'

export const Route = createFileRoute('/_authenticated/clubs/$clubId')({
  component: function ClubRoute() {
    const { clubId } = Route.useParams()
    const navigate = useNavigate()
    return (
      <div className="w-full min-w-0 max-w-full space-y-16">
        <ClubPage clubId={clubId} onMatch={(club) => navigate({ to: '/match/new', search: { clubId: club.id } })} />
        <ClubMatches clubId={clubId} />
      </div>
    )
  },
})