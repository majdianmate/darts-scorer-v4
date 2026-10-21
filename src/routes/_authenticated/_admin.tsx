// src/routes/_authenticated/_admin.tsx  (layout, nincs URL-je)
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { requireAdmin } from '#/features/auth/lib/route-guards'

export const Route = createFileRoute('/_authenticated/_admin')({
  beforeLoad: requireAdmin,
  component: Outlet,
})