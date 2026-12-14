import { requireAuth } from '#/features/auth/route-guard'
import { createFileRoute, Outlet } from '@tanstack/react-router'

/** A belépést igénylő oldalak közös rétege: belépés nélkül a /sign-in-re dob. Csak a böngészőben fut, mert a munkamenet ott van. */
export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: ({ location }) => requireAuth(location),
  component: Outlet,
})