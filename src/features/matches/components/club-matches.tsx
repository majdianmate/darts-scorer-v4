import { useNavigate } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import '#/features/clubs/clubs.css'
import '../matches.css'
import { useClubMatches } from '../hooks/use-club-matches'
import { MatchesList } from './matches-list'

export function ClubMatches({ clubId }: { clubId: string }) {
  const navigate = useNavigate()
  const { data, isPending, error, refetch } = useClubMatches(clubId)
  const newMatch = () => navigate({ to: '/match/new', search: { clubId } })

  return (
    <section className="clubs mx-auto w-full min-w-0 max-w-5xl space-y-8 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="cl-display text-5xl md:text-7xl">Matches</h2>
        <button type="button" onClick={newMatch} className="mt-box mt-press inline-flex items-center gap-2 bg-warning px-5 py-3 text-lg font-black uppercase text-[#1F2937]">
          <Plus className="size-5" strokeWidth={4} /> New match
        </button>
      </div>
      <MatchesList matches={data} pending={isPending} error={error} onRetry={() => refetch()} showClub={false}
        emptyText="This club hasn't played yet." onNew={newMatch} />
    </section>
  )
}