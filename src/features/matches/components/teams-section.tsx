import { useEffect, useMemo, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Shuffle } from 'lucide-react'
import { MAX_TEAMS, playersColor, soloName, type Candidate, type TeamDraft } from '../lib/new-match-state'
import { Segmented } from './segmented'
import { SectionHead } from './section-head'
import { TeamCard } from './team-card'
import { getCandidateColors } from '../services/get-candidate-colors.service'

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

const keysOf = (players: Candidate[]) => players.map((p) => p.key).join('|')
const sigOf = (players: Candidate[]) => players.map((p) => `${p.key}:${p.color ?? ''}`).join('|')

export function TeamsSection({ teams, onCount, onChange, onAdd, onImport, onRandom }: Props) {
  // A játékosok saját színe (a Settingsből): a szerverről kérjük le, ha a jelölt adatában nincs
  const ids = useMemo(() => {
    const userIds = new Set<string>()
    const memberIds = new Set<string>()
    for (const t of teams)
      for (const p of t.players) {
        if (p.color) continue
        if (p.userId) userIds.add(p.userId)
        if (p.memberId) memberIds.add(p.memberId)
      }
    return { userIds: [...userIds].sort(), memberIds: [...memberIds].sort() }
  }, [teams])
  const { data: palette } = useQuery({
    queryKey: ['candidate-colors', ids],
    queryFn: () => getCandidateColors({ data: ids }),
    enabled: ids.userIds.length + ids.memberIds.length > 0,
    staleTime: 60_000,
  })

  // A csapatok a játékosok színével kiegészítve
  const colored = useMemo(
    () =>
      teams.map((t) => ({
        ...t,
        players: t.players.map((p) =>
          p.color ? p : { ...p, color: (p.userId ? palette?.users[p.userId] : undefined) ?? (p.memberId ? palette?.members[p.memberId] : undefined) ?? null },
        ),
      })),
    [teams, palette],
  )

  // Ha egy csapat tagjai (vagy azok színe) változnak: a csapat a játékosok saját színét kapja (egyedül ez, többen az első
  // szabad). Egyedül lévő játékosnál a neve is a játékos neve; ha az automatikus név már nem illik (több tag lett),
  // visszaáll "Team N"-re. Kézzel írt nevet nem bánt.
  const prev = useRef<Map<string, { keys: string; sig: string; players: Candidate[] }> | null>(null)
  useEffect(() => {
    const before = prev.current
    prev.current = new Map(colored.map((t) => [t.id, { keys: keysOf(t.players), sig: sigOf(t.players), players: t.players }]))
    if (!before) return
    colored.forEach((t, i) => {
      const old = before.get(t.id)
      const base = teams[i]
      if (!old || !base || old.sig === sigOf(t.players)) return
      const keysChanged = old.keys !== keysOf(t.players)
      const taken = colored.filter((_, k) => k !== i).map((x) => x.color)
      const color = playersColor(t.players, taken) ?? base.color
      const only = t.players.length === 1 ? t.players[0] : undefined
      if (keysChanged && only) {
        onChange(i, { ...base, name: soloName(only), color })
      } else if (keysChanged && old.players.length === 1 && old.players[0] && base.name === soloName(old.players[0])) {
        onChange(i, { ...base, name: `Team ${i + 1}`, color })
      } else if (color !== base.color) {
        onChange(i, { ...base, color })
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colored])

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
        {colored.map((t, i) => (
          <TeamCard key={t.id} index={i} team={t} taken={colored.filter((_, k) => k !== i).map((x) => x.color)}
            onChange={(team) => onChange(i, team)} onAdd={() => onAdd(i)} onImport={onImport ? () => onImport(i) : undefined} />
        ))}
      </div>
    </section>
  )
}