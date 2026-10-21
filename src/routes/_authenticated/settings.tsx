// src/routes/_authenticated/settings.tsx
import { createFileRoute } from '@tanstack/react-router'
import { SettingsPage } from '#/features/auth/pages/settings-page'

export const Route = createFileRoute('/_authenticated/settings')({
  component: SettingsPage,
})