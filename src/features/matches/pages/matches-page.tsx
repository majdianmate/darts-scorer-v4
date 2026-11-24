import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import '#/features/clubs/clubs.css'
import '../matches.css'
import { MatchesList } from '../components/matches-list'
import { Segmented } from '../components/segmented'
import { useMyMatches } from '../hooks/use-my-matches'

type Filter = 'ALL' | 'LIVE' | 'DONE'

export function MatchesPage() {
  const navigate = useNavigate()
  const { data: matches, isPending, error, refetch } = useMyMatches()
  const [filter, setFilter] = useState<Filter>('ALL')

  const live = matches?.filter((m) => m.status === 'ONGOING') ?? []
  const done = matches?.filter((m) => m.status !== 'ONGOING') ?? []
  const shown = filter === 'LIVE' ? live : filter === 'DONE' ? done : matches
  const newMatch = () => navigate({ to: '/match/new', search: {} })

  return (
    <div className="clubs w-full min-w-0 max-w-full space-y-10 overflow-x-clip px-5">
      <header className="mt-box-lg flex flex-wrap items-end justify-between gap-6 bg-primary px-6 py-8 md:px-10">
        <div>
          <span className="inline-block -rotate-1 border-[3px] border-[var(--mt-ink)] bg-warning px-2 py-1 text-xs font-black uppercase text-[#1F2937]">Your games</span>
          <h1 className="cl-display mt-4 text-[14vw] text-white sm:text-8xl">Matches</h1>
        </div>
        <button type="button" onClick={newMatch} className="mt-box mt-press inline-flex items-center gap-2 bg-warning px-6 py-4 text-xl font-black uppercase text-[#1F2937]">
          <Plus className="size-5" strokeWidth={4} /> New match
        </button>
      </header>

      <Segmented label="Filter matches" value={filter} onChange={setFilter}
        options={[
          { value: 'ALL', label: `All - ${matches?.length ?? 0}` },
          { value: 'LIVE', label: `Live - ${live.length}` },
          { value: 'DONE', label: `Finished - ${done.length}` },
        ]} />

      <MatchesList matches={shown} pending={isPending} error={error} onRetry={() => refetch()}
        emptyText={filter === 'ALL' ? "You haven't played any matches yet." : 'Nothing in this filter.'} onNew={filter === 'ALL' ? newMatch : undefined} />
    </div>
  )
}