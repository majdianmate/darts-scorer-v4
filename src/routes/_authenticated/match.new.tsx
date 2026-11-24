import { createFileRoute } from '@tanstack/react-router'
import { NewMatchPage } from '#/features/matches/pages/new-match-page'

export const Route = createFileRoute('/_authenticated/match/new')({
  validateSearch: (search: Record<string, unknown>): { clubId?: string } => ({
    clubId: typeof search.clubId === 'string' ? search.clubId : undefined,
  }),
  component: function NewMatchRoute() {
    const { clubId } = Route.useSearch()
    return <NewMatchPage clubId={clubId} />
  },
})