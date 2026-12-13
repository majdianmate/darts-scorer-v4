import { PassesIndexPage } from '#/features/darts-pass/pages/passes-index-page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/passes/')({ component: PassesIndexPage })