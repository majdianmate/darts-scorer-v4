import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { FormAlert } from '#/features/auth/components/form-alert'
import { useFriends } from '#/features/friends/hooks/use-friends'
import { useClubs } from '#/features/clubs/hooks/use-clubs'
import { acceptedMembers, memberName } from '#/features/clubs/lib/club-view'
import '#/features/clubs/clubs.css'
import '../matches.css'
import { CandidatePicker } from '../components/candidate-picker'
import { GameSettings } from '../components/game-settings'
import { MatchHero, MatchMarquee } from '../components/match-hero'
import { formatLine, MatchSummary } from '../components/match-summary'
import { RandomTeams } from '../components/random-teams'
import { SourceSwitch } from '../components/source-switch'
import { SquadImport } from '../components/squad-import'
import { TeamsSection } from '../components/teams-section'
import { ThrowOrder } from '../components/throw-order'
import { useCreateMatch } from '../hooks/use-create-match'
import { useMe } from '../hooks/use-me'
import { useUserElos } from '../hooks/use-user-elos'
import {
  addTeams, buildInput, DEFAULT_SETTINGS, MAX_PLAYERS, problems, randomTeams,
  type Candidate, type MatchSettings, type Source, type TeamDraft,
} from '../lib/new-match-state'

/** A user ELO-ja, ha a lekérdezés tartalmazza (különben null: ismeretlen). */
const eloOf = (u: unknown): number | null => {
  const e = (u as { elo?: unknown } | null | undefined)?.elo
  return typeof e === 'number' ? e : null
}

export function NewMatchPage({ clubId }: { clubId?: string }) {
  const navigate = useNavigate()
  const { data: clubs = [] } = useClubs()
  const { data: friends = [] } = useFriends()
  const { data: me } = useMe()
  const create = useCreateMatch()

  const [source, setSource] = useState<Source>(clubId ? { kind: 'CLUB', clubId } : { kind: 'FRIENDS' })
  const [settings, setSettings] = useState<MatchSettings>(DEFAULT_SETTINGS)
  const [teams, setTeams] = useState<TeamDraft[]>(() => addTeams([], 2))
  const [adding, setAdding] = useState<number | null>(null)
  const [importing, setImporting] = useState<number | null>(null)
  const [randomOpen, setRandomOpen] = useState(false)

  const club = source.kind === 'CLUB' ? clubs.find((c) => c.id === source.clubId) ?? null : null

  // A barátok ELO-ja külön kérdésből jön (a barátlista egy SQL függvényből érkezik, abban nincs ELO).
  const friendIds = useMemo(() => friends.map(({ user }) => user.id), [friends])
  const { data: elos } = useUserElos(source.kind === 'FRIENDS' ? friendIds : [])

  // A választható játékosok (profilképpel és ELO-val): klub-meccsnél a klub tagjai (vendéggel), barát-meccsnél te + a barátaid.
  // A vendégnek nincs ELO-ja (null).
  const candidates = useMemo<Candidate[]>(() => {
    if (source.kind === 'CLUB') {
      if (!club) return []
      return acceptedMembers(club).map((m) => ({
        key: m.id,
        memberId: m.id,
        name: memberName(m),
        image: m.user?.image ?? null,
        isGuest: m.role === 'GUEST',
        elo: m.role === 'GUEST' ? null : eloOf(m.user),
      }))
    }
    const mine: Candidate[] = me ? [{ key: me.id, userId: me.id, name: me.name, image: me.image, isGuest: false, elo: eloOf(me) }] : []
    return [
      ...mine,
      ...friends.map(({ user }) => ({
        key: user.id,
        userId: user.id,
        name: user.displayName,
        image: user.image,
        isGuest: false,
        elo: elos?.[user.id] ?? null,
      })),
    ]
  }, [source.kind, club, friends, me, elos])

  // Te kerülsz az A csapat élére, de csak akkor, ha MÉG SENKI nincs egyik csapatban sem (a frissítő belül is ellenőrzi,
  // így soha nem ír felül importált vagy kézzel hozzáadott játékosokat).
  const sourceKey = source.kind === 'CLUB' ? `club:${source.clubId ?? ''}` : 'friends'
  useEffect(() => {
    const mine = candidates.find((c) => (source.kind === 'CLUB' ? c.memberId === club?.myMemberId : c.userId === me?.id))
    if (!mine) return
    setTeams((ts) => (ts.some((t) => t.players.length > 0) ? ts : ts.map((t, i) => (i === 0 ? { ...t, players: [mine] } : t))))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceKey, candidates.length, me?.id])

  const changeSource = (next: Source) => { setSource(next); setTeams((ts) => ts.map((t) => ({ ...t, players: [] }))) }
  const setTeamCount = (n: number) => setTeams((ts) => (n > ts.length ? addTeams(ts, n) : ts.slice(0, n)))
  const updateTeam = (i: number, team: TeamDraft) => setTeams((ts) => ts.map((t, k) => (k === i ? team : t)))

  // Hozzáadás: mindig a friss állapotból számol, a már bent lévőket (bármelyik csapatban) kihagyja, a többit nem érinti.
  const addPlayers = (i: number, players: Candidate[]) =>
    setTeams((ts) => {
      const taken = new Set(ts.flatMap((t) => t.players.map((p) => p.key)))
      const fresh = players.filter((p) => !taken.has(p.key))
      return ts.map((t, k) => (k === i ? { ...t, players: [...t.players, ...fresh].slice(0, MAX_PLAYERS) } : t))
    })

  // Squad import: a tagok mellé a squad nevét és ikonját is átveszi, a színét pedig akkor, ha másik csapat nem használja.
  const importSquad = (i: number, players: Candidate[], squad: { name: string; color: string; icon: string | null }) =>
    setTeams((ts) => {
      const taken = new Set(ts.flatMap((t) => t.players.map((p) => p.key)))
      const fresh = players.filter((p) => !taken.has(p.key))
      const colorFree = !ts.some((t, k) => k !== i && t.color.toLowerCase() === squad.color.toLowerCase())
      return ts.map((t, k) =>
        k === i
          ? { ...t, name: squad.name, icon: squad.icon, color: colorFree ? squad.color : t.color, players: [...t.players, ...fresh].slice(0, MAX_PLAYERS) }
          : t,
      )
    })

  const generate = (count: number, players: Candidate[]) => setTeams((ts) => randomTeams(ts, count, players))

  const used = new Set(teams.flatMap((t) => t.players.map((p) => p.key)))
  const issues = problems(source, teams)
  const remaining = (i: number | null) => (i === null ? 0 : MAX_PLAYERS - (teams[i]?.players.length ?? 0))

  const start = () => {
    if (issues.length > 0 || create.isPending) return
    create.mutate(buildInput(source, settings, teams), {
      onSuccess: (r) => {
        toast.success('Match created')
        navigate({ to: '/matches/$matchId', params: { matchId: r.id } })
      },
    })
  }

  const outLabel = settings.outMode === 'DOUBLE' ? 'DOUBLE OUT' : settings.outMode === 'MASTER' ? 'MASTER OUT' : 'STRAIGHT OUT'
  const line = `${settings.startingScore} · ${outLabel} · ${formatLine(settings).toUpperCase()}`

  return (
    <div className="clubs w-full min-w-0 max-w-full space-y-8 overflow-x-clip">
      <MatchHero tag={club ? club.name.toUpperCase() : source.kind === 'CLUB' ? 'CLUB MATCH' : 'FRIENDS MATCH'} badge={String(settings.startingScore)} line={line} />
      <MatchMarquee words={[line, `${teams.length} TEAMS`, "TONIGHT'S OCHE", 'GAME ON']} />

      <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-8">
          <SourceSwitch source={source} clubs={clubs} onChange={changeSource} />
          <GameSettings settings={settings} onChange={setSettings} teamNames={teams.map((t) => t.name)} />
          <TeamsSection teams={teams} onCount={setTeamCount} onChange={updateTeam} onAdd={setAdding}
            onImport={source.kind === 'CLUB' && club ? setImporting : undefined}
            onRandom={candidates.length >= 2 ? () => setRandomOpen(true) : undefined} />
          <ThrowOrder teams={teams} />
          {create.error && <FormAlert message={create.error.message} />}
        </div>

        <div>
          <MatchSummary settings={settings} teams={teams} issues={issues} pending={create.isPending} onStart={start} />
        </div>
      </div>

      <CandidatePicker open={adding !== null} onClose={() => setAdding(null)} title="Add player" candidates={candidates} usedKeys={used}
        remaining={remaining(adding)} onPick={(c) => adding !== null && addPlayers(adding, [c])} />
      <SquadImport open={importing !== null} onClose={() => setImporting(null)} club={club} candidates={candidates} usedKeys={used}
        remaining={remaining(importing)} onImport={(ps, squad) => importing !== null && importSquad(importing, ps, squad)} />
      <RandomTeams open={randomOpen} onClose={() => setRandomOpen(false)} candidates={candidates} initial={used} initialCount={teams.length} onGenerate={generate} />
    </div>
  )
}