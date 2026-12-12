import { createFileRoute } from '@tanstack/react-router'
import { MatchesPage } from '#/features/match/pages/matches-page'

/** /match: a saját meccseim listája */
export const Route = createFileRoute('/_authenticated/match/')({ component: MatchesPage })