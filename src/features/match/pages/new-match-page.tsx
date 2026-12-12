import { useNavigate } from '@tanstack/react-router'
import '../match.css'
import { NewMatchModal } from '../components/new-match-modal'

/** Új meccs: a létrehozó modal. Bezárás → vissza (a klubból indítva a klub oldalára), siker → az új meccs oldala. */
export function NewMatchPage({ clubId }: { clubId?: string }) {
  const navigate = useNavigate()
  return (
    <NewMatchModal
      clubId={clubId}
      onClose={() => (clubId ? navigate({ to: '/clubs/$clubId', params: { clubId } }) : navigate({ to: '/' }))}
      onCreated={(matchId) => navigate({ to: '/match/$matchId', params: { matchId } })}
    />
  )
}