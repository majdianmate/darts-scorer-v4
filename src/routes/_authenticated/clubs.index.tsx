import { ClubsPage } from '#/features/clubs/pages/clubs-page'
import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/_authenticated/clubs/')({ component: ClubsPage })