import { Outlet, createFileRoute } from '@tanstack/react-router'
import { useRealtime } from '#/hooks/use-realtime' // az útvonal attól függ, hova tetted a hookot

function ClubsLayout() {
  return <Outlet />
}

export const Route = createFileRoute('/_authenticated/clubs')({ component: ClubsLayout })