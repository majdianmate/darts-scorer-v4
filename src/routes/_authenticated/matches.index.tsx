import { createFileRoute } from '@tanstack/react-router'
import { MatchesPage } from '#/features/matches/pages/matches-page'

export const Route = createFileRoute('/_authenticated/matches/')({
  component: MatchesPage,
})