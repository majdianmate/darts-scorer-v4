import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { NewMatchPage } from '#/features/match/pages/new-match-page'

/** /match/new  (a klubból indítva: /match/new?clubId=...) */
export const Route = createFileRoute('/_authenticated/match/new')({
  validateSearch: z.object({ clubId: z.string().uuid().optional() }),
  component: NewMatchRoute,
})

function NewMatchRoute() {
  const { clubId } = Route.useSearch()
  return <NewMatchPage clubId={clubId} />
}