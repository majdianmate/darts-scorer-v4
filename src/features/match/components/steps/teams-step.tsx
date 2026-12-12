import { useState } from 'react'
import { Shuffle } from 'lucide-react'
import {
  addTeams, MAX_PLAYERS, MAX_TEAMS, randomTeams, refreshTeams, sameColor,
  type Candidate, type Lookup, type TeamDraft,
} from '../../lib/teams'
import type { Draft } from '../../lib/new-match-draft'
import { CandidatePicker } from '../candidate-picker'
import { RandomTeams } from '../random-teams'
import { SectionHead } from '../section-head'
import { Segmented } from '../segmented'
import { SquadImport, type ImportedSquad } from '../squad-import'
import { TeamCard } from '../team-card'

interface Props {
  draft: Draft
  onChange: (d: Draft) => void
  candidates: Candidate[]
  byKey: Lookup
  loading: boolean
}

/** 3. lépés: csapatok (név, szín, ikon), játékosok, squad-import, random csapatok. A név és a szín alapból a játékosokból jön. */
export function TeamsStep({ draft, onChange, candidates, byKey, loading }: Props) {
  const [adding, setAdding] = useState<number | null>(null)
  const [importing, setImporting] = useState<number | null>(null)
  const [randomOpen, setRandomOpen] = useState(false)

  const teams = draft.teams
  const used = new Set(teams.flatMap((t) => t.players))
  const remaining = (i: number | null) => (i === null ? 0 : MAX_PLAYERS - (teams[i]?.players.length ?? 0))

  /** Mentés: az automatikus név / szín a friss játékosokból újraszámolva. */
  const commit = (next: TeamDraft[]) => onChange({ ...draft, teams: refreshTeams(next, byKey) })
  const patch = (i: number, fn: (t: TeamDraft) => TeamDraft) => commit(teams.map((t, k) => (k === i ? fn(t) : t)))

  const setCount = (n: number) => commit(n > teams.length ? addTeams(teams, n) : teams.slice(0, n))

  // Hozzáadás: a már bent lévőket (bármelyik csapatban) kihagyja
  const addPlayer = (i: number, key: string) =>
    patch(i, (t) => (used.has(key) ? t : { ...t, players: [...t.players, key].slice(0, MAX_PLAYERS) }))

  // Squad import: a tagok mellé a squad nevét és ikonját is átveszi, a színét pedig akkor, ha másik csapat nem használja
  const importSquad = (i: number, players: Candidate[], squad: ImportedSquad) =>
    patch(i, (t) => {
      const fresh = players.filter((p) => !used.has(p.key)).map((p) => p.key)
      const colorFree = !teams.some((o, k) => k !== i && sameColor(o.color, squad.color))
      return {
        ...t,
        name: squad.name.slice(0, 30),
        autoName: false,
        icon: squad.icon,
        color: colorFree ? squad.color : t.color,
        autoColor: colorFree ? false : t.autoColor,
        players: [...t.players, ...fresh].slice(0, MAX_PLAYERS),
      }
    })

  const generate = (count: number, players: Candidate[], balance: boolean) => commit(randomTeams(teams, count, players, balance))

  const clubId = draft.kind === 'CLUB' ? draft.clubId : null

  return (
    <section className="@container mt-box bg-card">
      <SectionHead n="02" title="Teams">
        <div className="flex flex-wrap items-center gap-3">
          {candidates.length >= 2 && (
            <button type="button" onClick={() => setRandomOpen(true)} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-4 py-2.5 text-sm font-black uppercase text-[#1F2937]">
              <Shuffle className="size-4" strokeWidth={3} /> Random teams
            </button>
          )}
          <Segmented label="Number of teams" value={teams.length} onChange={setCount}
            options={Array.from({ length: MAX_TEAMS - 1 }, (_, k) => ({ value: k + 2, label: `${k + 2} teams` }))} />
        </div>
      </SectionHead>

      {loading && <p className="px-5 text-sm font-bold text-muted-foreground">Loading players…</p>}
      {!loading && candidates.length === 0 && (
        <p className="mt-box-sm mt-hatch mx-5 bg-card p-4 text-sm font-bold">
          {draft.kind === 'CLUB' ? 'This club has no members to pick from.' : 'Add some friends first, then you can pick them here.'}
        </p>
      )}

      <div className="grid gap-6 p-5 pt-2 @3xl:grid-cols-2">
        {teams.map((t, i) => (
          <TeamCard
            key={t.id}
            index={i}
            team={t}
            byKey={byKey}
            taken={teams.filter((_, k) => k !== i).map((x) => x.color)}
            onChange={(team) => patch(i, () => team)}
            onPlayers={(players) => patch(i, (x) => ({ ...x, players }))}
            onAuto={(what) => patch(i, (x) => (what === 'name' ? { ...x, autoName: true } : { ...x, autoColor: true }))}
            onAdd={() => setAdding(i)}
            onImport={clubId ? () => setImporting(i) : undefined}
          />
        ))}
      </div>

      {adding !== null && (
        <CandidatePicker
          title={`Add player · Team ${String.fromCharCode(65 + adding)}`}
          onClose={() => setAdding(null)}
          candidates={candidates}
          usedKeys={used}
          remaining={remaining(adding)}
          onPick={(c) => addPlayer(adding, c.key)}
        />
      )}
      {importing !== null && clubId && (
        <SquadImport
          onClose={() => setImporting(null)}
          clubId={clubId}
          candidates={candidates}
          usedKeys={used}
          remaining={remaining(importing)}
          onImport={(players, squad) => importSquad(importing, players, squad)}
        />
      )}
      {randomOpen && <RandomTeams onClose={() => setRandomOpen(false)} candidates={candidates} initial={used} initialCount={teams.length} onGenerate={generate} />}
    </section>
  )
}