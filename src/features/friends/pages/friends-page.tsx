import { useState } from 'react'
import { FormAlert } from '#/features/auth/components/form-alert'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { AddRivalSheet } from '../components/add-rival-sheet'
import { Tag } from '../components/art'
import { InvitesSheet } from '../components/invites-sheet'
import { Marquee } from '../components/marquee'
import { PenaltyBox } from '../components/penalty-box'
import { PlayerCard } from '../components/player-card'
import { RosterHero } from '../components/roster-hero'
import { useBlockUser, useRemoveFriend } from '../hooks/use-friend-mutations'
import { useFriends, useIncomingRequests } from '../hooks/use-friends'
import '../friends.css'

export function FriendsPage() {
  const [sheet, setSheet] = useState<'add' | 'invites' | null>(null)
  const { data: friends, isPending, error } = useFriends()
  const { data: incoming } = useIncomingRequests()
  const remove = useRemoveFriend()
  const block = useBlockUser()
  const actionError = remove.error ?? block.error

  if (error) return <FormAlert message={error.message} />
  if (isPending) return <PageSpinner />

  return (
    <div className="roster w-full min-w-0 max-w-full space-y-10 overflow-x-clip">
      <RosterHero friendCount={friends.length} incomingCount={incoming?.length ?? 0} onAdd={() => setSheet('add')} onInvites={() => setSheet('invites')} />
      <Marquee />

      <section className='px-5'>
        <div className="mb-10 flex flex-wrap items-end gap-4">
          <h2 className="display text-6xl md:text-8xl">Your crew</h2>
          <Tag className="-rotate-3 bg-warning text-primary-foreground">{friends.length} on the wall</Tag>
        </div>
        {actionError && <div className="mb-6"><FormAlert message={actionError.message} /></div>}

        {friends.length === 0 ? (
          <div className="r-brut grid place-items-center gap-5 bg-card px-6 py-16 text-center">
            <p className="display text-4xl md:text-6xl">The wall is empty.</p>
            <p className="max-w-md font-semibold text-muted-foreground">Add a rival and start your first leg together.</p>
            <button type="button" onClick={() => setSheet('add')} className="r-brut r-press display bg-warning px-8 py-4 text-3xl text-primary-foreground">Add friend</button>
          </div>
        ) : (
          <ul className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
            {friends.map((f, i) => (
              <PlayerCard key={f.requestId} entry={f} index={i} busy={remove.isPending || block.isPending}
                onRemove={() => remove.mutate(f.user.id)} onBlock={() => block.mutate(f.user.id)} />
            ))}
          </ul>
        )}
      </section>

      <PenaltyBox />
      <AddRivalSheet open={sheet === 'add'} onClose={() => setSheet(null)} />
      <InvitesSheet open={sheet === 'invites'} onClose={() => setSheet(null)} />
    </div>
  )
}
