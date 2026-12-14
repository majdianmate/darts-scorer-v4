import { createFileRoute, Outlet } from '@tanstack/react-router'
import { AuthShell } from '#/features/auth/components/auth-shell'
import { requireGuest } from '#/features/auth/route-guard'

/** A vendég-oldalak (belépés, regisztráció, elfelejtett jelszó) közös rétege: plakátos váz; ha már be vagy lépve, a főoldalra dob. Csak a böngészőben fut, mert a munkamenet ott van. */
export const Route = createFileRoute('/_auth')({
  ssr: false,
  beforeLoad: requireGuest,
  component: () => (
    <AuthShell>
      <Outlet />
    </AuthShell>
  ),
})