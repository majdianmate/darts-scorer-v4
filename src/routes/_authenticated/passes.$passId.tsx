import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { isPassId, type PassId } from '#/features/darts-pass/lib/passes'
import { PassPage } from '#/features/darts-pass/pages/pass-page'

// /passes/darts-pass: minden passnak saját oldala van; ismeretlen pass a listára visz
export const Route = createFileRoute('/_authenticated/passes/$passId')({
  beforeLoad: ({ params }) => {
    if (!isPassId(params.passId)) throw redirect({ to: '/passes' })
  },
  component: PassRoute,
})

function PassRoute() {
  const { passId } = Route.useParams()
  const navigate = useNavigate()
  return <PassPage key={passId} passId={passId as PassId} onSwitch={(p) => void navigate({ to: '/passes/$passId', params: { passId: p } })} />
}