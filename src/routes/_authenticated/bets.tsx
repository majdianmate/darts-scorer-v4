import { createFileRoute } from '@tanstack/react-router'
import { BetsPage } from '#/features/bets/pages/bets-page'

export const Route = createFileRoute('/_authenticated/bets')({ component: BetsPage })