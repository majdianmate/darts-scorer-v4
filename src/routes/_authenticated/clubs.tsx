import { Outlet, createFileRoute } from '@tanstack/react-router'

// Elrendezés-útvonal: a /clubs (clubs.index.tsx) és a /clubs/:clubId (clubs.$clubId.tsx) ide renderel.
export const Route = createFileRoute('/_authenticated/clubs')({ component: Outlet })
