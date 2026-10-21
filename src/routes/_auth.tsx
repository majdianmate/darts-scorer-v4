// src/routes/_auth.tsx
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { requireGuest } from '#/features/auth/lib/route-guards'

export const Route = createFileRoute('/_auth')({
  ssr: false, // ugyanezért
  beforeLoad: requireGuest,
  component: () => (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Outlet />
    </div>
  ),
})