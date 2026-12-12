import { useNavigate } from '@tanstack/react-router'
import '../match.css'
import { NewMatchModal } from './new-match-modal'

interface Props {
  /** Klub-meccsnél a klub: a modal a beállításokkal indul, a klub előre ki van választva. */
  clubId?: string
  onClose: () => void
}

/**
 * Az új meccs ablaka a jelenlegi oldal fölött (nincs oldalváltás): bárhonnan megnyitható, ahol van "Match" / "New match" gomb.
 * Siker után az új meccs oldalára visz. Feltételesen renderelendő (`{open && <NewMatchLauncher … />}`), mert a modal indulásakor olvassa a `clubId`-t.
 */
export function NewMatchLauncher({ clubId, onClose }: Props) {
  const navigate = useNavigate()
  return <NewMatchModal clubId={clubId} onClose={onClose} onCreated={(matchId) => navigate({ to: '/match/$matchId', params: { matchId } })} />
}