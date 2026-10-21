// src/routes/_authenticated/_admin/admin.tsx  → /admin
import { createFileRoute } from '@tanstack/react-router'
import { AdminUsersPage } from '#/features/auth/pages/admin-users-page'

export const Route = createFileRoute('/_authenticated/_admin/admin')({
  component: AdminUsersPage,
})