import { useCallback, useState } from 'react'
import { Plus } from 'lucide-react'
import '#/features/clubs/clubs.css'
import '../match.css'
import { useClubMatches } from '../hooks/use-match-lists'
import { MatchesList } from './matches-list'
import { NewMatchLauncher } from './new-match-launcher'

/** A klub meccsei a klub oldalán; innen indítható új klub-meccs (az ablak a klubbal előre kiválasztva nyílik). */
export function ClubMatches({ clubId }: { clubId: string }) {
  const { data, isPending, error, refetch } = useClubMatches(clubId)
  const [creating, setCreating] = useState(false)
  const close = useCallback(() => setCreating(false), [])
  const newMatch = () => setCreating(true)

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="cl-display text-3xl">Matches {data && <span className="font-mono text-base font-bold text-muted-foreground">({data.length})</span>}</h2>
        <button type="button" onClick={newMatch} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-5 py-3 text-lg font-black uppercase text-[#1F2937]">
          <Plus className="size-5" strokeWidth={4} /> New match
        </button>
      </div>
      <MatchesList matches={data} pending={isPending} error={error} onRetry={() => void refetch()} showClub={false} emptyText="This club hasn't played yet." onNew={newMatch} />
      {creating && <NewMatchLauncher clubId={clubId} onClose={close} />}
    </section>
  )
}