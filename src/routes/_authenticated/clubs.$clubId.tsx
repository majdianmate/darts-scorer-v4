import { createFileRoute } from '@tanstack/react-router'
import { ClubPage } from '#/features/clubs/pages/club-page'

export const Route = createFileRoute('/_authenticated/clubs/$clubId')({
  component: function ClubRoute() {
    const { clubId } = Route.useParams()
    return <ClubPage clubId={clubId} />
  },
})
