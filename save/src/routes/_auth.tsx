import { createFileRoute, Outlet } from '@tanstack/react-router'
import { AuthShell } from '#/features/auth/components/auth-shell'
import { requireGuest } from '#/features/auth/lib/route-guards'

export const Route = createFileRoute('/_auth')({
  ssr: false,
  beforeLoad: requireGuest,
  component: () => (
    <AuthShell>
      <Outlet />
    </AuthShell>
  ),
})
