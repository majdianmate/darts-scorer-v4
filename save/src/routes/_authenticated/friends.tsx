import { createFileRoute } from '@tanstack/react-router'
import { FriendsPage } from '#/features/friends/pages/friends-page'

export const Route = createFileRoute('/_authenticated/friends')({ component: FriendsPage })
