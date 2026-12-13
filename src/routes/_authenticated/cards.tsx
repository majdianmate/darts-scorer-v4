import { createFileRoute } from '@tanstack/react-router'
import { CardsPage } from '#/features/checkout_cards/pages/cards-page'

export const Route = createFileRoute('/_authenticated/cards')({ component: CardsPage })