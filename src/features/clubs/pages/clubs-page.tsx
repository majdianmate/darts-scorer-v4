import { useCallback, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { FormAlert } from '#/features/auth/components/form-alert'
import '../clubs.css'
import { ClubCard } from '../components/club-card'
import { ClubInvitesSheet } from '../components/club-invites-sheet'
import { ClubSheet } from '../components/club-sheet'
import { ClubsHero, ClubTag } from '../components/clubs-hero'
import { ClubsMarquee } from '../components/clubs-marquee'
import { NewMatchLauncher } from '#/features/match/components/new-match-launcher'
import { MemberManager } from '../components/member-manager'
import { useClubs } from '../hooks/use-clubs'
import { useGetIncomingClubInvites } from '../hooks/use-get-incoming-club-invites'
import type { MyClub } from '../types/club.types'

export function ClubsPage() {
  const navigate = useNavigate()
  const { data: clubs, isPending, error, refetch } = useClubs()
  const { data: invites = [] } = useGetIncomingClubInvites()

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<MyClub | null>(null)
  const [invitesOpen, setInvitesOpen] = useState(false)
  const [managerOpen, setManagerOpen] = useState(false)
  const [managerClubId, setManagerClubId] = useState<string | null>(null)
  const [matchClubId, setMatchClubId] = useState<string | null>(null)

  const openNew = () => { setEditing(null); setSheetOpen(true) }
  const openEdit = (c: MyClub) => { setEditing(c); setSheetOpen(true) }
  const openMembers = (c: MyClub) => { setManagerClubId(c.id); setManagerOpen(true) }
  const closeSheet = useCallback(() => setSheetOpen(false), [])
  const closeInvites = useCallback(() => setInvitesOpen(false), [])
  const closeManager = useCallback(() => setManagerOpen(false), [])
  const closeMatch = useCallback(() => setMatchClubId(null), [])
  const open = (c: MyClub) => navigate({ to: '/clubs/$clubId', params: { clubId: c.id } })

  // mindig a friss adatból: a meghívás / kirúgás után a panel azonnal frissül
  const managerClub = clubs?.find((c) => c.id === managerClubId)

  return (
    <div className="clubs w-full min-w-0 max-w-full space-y-10 overflow-x-clip">
      <ClubsHero clubCount={clubs?.length ?? 0} onNew={openNew} invites={invites.length} onInvites={() => setInvitesOpen(true)} />
      <ClubsMarquee />

      <section>
        <div className="mb-10 flex flex-wrap items-end gap-4">
          <h2 className="cl-display text-6xl md:text-8xl">Your clubs</h2>
          {clubs && <ClubTag className="-rotate-3 bg-warning text-primary-foreground">{clubs.length} on the board</ClubTag>}
        </div>

        {isPending ? <PageSpinner />
          : error ? <FormAlert message={error.message}><button type="button" onClick={() => refetch()} className="underline">Try again</button></FormAlert>
          : clubs.length === 0 ? (
            <div className="cl-brut mx-auto max-w-xl bg-card p-10 text-center">
              <p className="cl-display text-5xl">No clubs yet</p>
              <p className="mt-4 font-semibold text-muted-foreground">Start your own crew, or wait for an invite from a friend.</p>
              <button type="button" onClick={openNew} className="cl-brut cl-press mt-8 inline-flex items-center gap-2 bg-primary px-6 py-3 text-xl font-black uppercase text-primary-foreground">
                <Plus className="size-5" strokeWidth={4} /> Create the first one
              </button>
            </div>
          ) : (
            <ul className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
              {clubs.map((c, i) => <ClubCard key={c.id} club={c} index={i} onEdit={openEdit} onMembers={openMembers} onOpen={open} onMatch={(club) => setMatchClubId(club.id)} />)}
            </ul>
          )}
      </section>

      <ClubSheet open={sheetOpen} club={editing} onClose={closeSheet} />
      <ClubInvitesSheet open={invitesOpen} onClose={closeInvites} />
      {managerClub && <MemberManager open={managerOpen} club={managerClub} onClose={closeManager} />}
      {matchClubId && <NewMatchLauncher clubId={matchClubId} onClose={closeMatch} />}
    </div>
  )
}