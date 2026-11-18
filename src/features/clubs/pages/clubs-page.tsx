import { useCallback, useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { FormAlert } from '#/features/auth/components/form-alert'
import '../clubs.css'
import { ClubCard } from '../components/club-card'
import { ClubInvitesSheet } from '../components/club-invites-sheet'
import { ClubSheet } from '../components/club-sheet'
import { ClubsHero, ClubTag } from '../components/clubs-hero'
import { ClubsMarquee } from '../components/clubs-marquee'
import { useClubs, useIncomingClubInvites } from '../hooks/use-clubs'
import type { Club } from '../types/club.types'

interface Props {
  /** A MATCH gomb: a meccsindítás külön csomag, itt csak jelez. */
  onMatch?: (club: Club) => void
}

export function ClubsPage({ onMatch }: Props) {
  const router = useRouter()
  const { data: clubs, isPending, error, refetch } = useClubs()
  const { data: invites = [] } = useIncomingClubInvites()
  const [sheet, setSheet] = useState<'new' | 'invites' | null>(null)
  const [editing, setEditing] = useState<Club | null>(null)
  const closeSheet = useCallback(() => { setSheet(null); setEditing(null) }, [])
  // A /clubs/$clubId útvonal a 2. csomagban jön; addig is a megfelelő URL-re navigál.
  const open = (c: Club) => router.navigate({ to: `/clubs/${c.id}` as never })

  return (
    <div className="clubs w-full min-w-0 max-w-full space-y-10 overflow-x-clip">
      <ClubsHero clubCount={clubs?.length ?? 0} invites={invites.length} onNew={() => setSheet('new')} onInvites={() => setSheet('invites')} />
      <ClubsMarquee />
      <section className='px-5'>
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
              <button type="button" onClick={() => setSheet('new')} className="cl-brut cl-press mt-8 inline-flex items-center gap-2 bg-primary px-6 py-3 text-xl font-black uppercase text-primary-foreground">
                <Plus className="size-5" strokeWidth={4} /> Create the first one
              </button>
            </div>
          ) : (
            <ul className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
              {clubs.map((c, i) => <ClubCard key={c.id} club={c} index={i} onOpen={open} onEdit={(x) => { setEditing(x); setSheet('new') }} onMatch={onMatch} />)}
            </ul>
          )}
      </section>
      <ClubSheet open={sheet === 'new'} club={editing} onClose={closeSheet} />
      <ClubInvitesSheet open={sheet === 'invites'} onClose={closeSheet} />
    </div>
  )
}
