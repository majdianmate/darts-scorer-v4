import { createFileRoute } from '@tanstack/react-router'
import { ClubsPage } from '#/features/clubs/pages/clubs-page'

export const Route = createFileRoute('/_authenticated/clubs/')({ component: () => <ClubsPage /> })
