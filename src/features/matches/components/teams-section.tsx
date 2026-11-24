import { Shuffle } from 'lucide-react'
import { MAX_TEAMS, type TeamDraft } from '../lib/new-match-state'
import { Segmented } from './segmented'
import { SectionHead } from './section-head'
import { TeamCard } from './team-card'

interface Props {
  teams: TeamDraft[]
  onCount: (n: number) => void
  onChange: (i: number, team: TeamDraft) => void
  onAdd: (i: number) => void
  /** Csak klub-meccsnél (van klub, amiből squadot lehet importálni). */
  onImport?: (i: number) => void
  /** Random csapatgenerálás (akkor van, ha van kiből válogatni). */
  onRandom?: () => void
}

export function TeamsSection({ teams, onCount, onChange, onAdd, onImport, onRandom }: Props) {
  return (
    <section className="@container mt-box bg-card">
      <SectionHead n="02" title="Teams">
        <div className="flex flex-wrap items-center gap-3">
          {onRandom && (
            <button type="button" onClick={onRandom} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-4 py-2.5 text-sm font-black uppercase text-[#1F2937]">
              <Shuffle className="size-4" strokeWidth={3} /> Random teams
            </button>
          )}
          <Segmented label="Number of teams" value={teams.length} onChange={onCount}
            options={Array.from({ length: MAX_TEAMS - 1 }, (_, k) => ({ value: k + 2, label: `${k + 2} teams` }))} />
        </div>
      </SectionHead>
      <div className="grid gap-6 p-5 pt-2 @3xl:grid-cols-2">
        {teams.map((t, i) => (
          <TeamCard key={t.id} index={i} team={t} taken={teams.filter((_, k) => k !== i).map((x) => x.color)}
            onChange={(team) => onChange(i, team)} onAdd={() => onAdd(i)} onImport={onImport ? () => onImport(i) : undefined} />
        ))}
      </div>
    </section>
  )
}