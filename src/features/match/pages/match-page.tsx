import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, BarChart3, Dices, Eye, Trophy } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '#/lib/utils'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { MatchBetsDialog } from '#/features/bets/components/match-bets-dialog'
import { onColor } from '#/features/clubs/lib/colors'
import '#/features/clubs/clubs.css'
import '../match.css'
import { MatchBar } from '../components/match-bar'
import { MatchResult } from '../components/match-result'
import { MatchSettingsDialog } from '../components/match-settings-dialog'
import { ScoreEntry } from '../components/score-entry'
import { TeamPanel } from '../components/team-panel'
import { VisitsChart } from '../components/visits-chart'
import { legsToWin } from '../engine/structure'
import { MatchError } from '../errors/match-error'
import { ScoreDisplayOverlay } from '#/features/shop/components/score-display/score-display-overlay'
import { EntranceOverlay } from '#/features/shop/components/entrance/entrance-overlay'
import { VictoryOverlay } from '#/features/shop/components/victory/victory-overlay'
import { useEntrances } from '#/features/shop/hooks/use-entrances'
import { useVictory } from '#/features/shop/hooks/use-victory'
import { useCurrentUser } from '#/features/auth/hooks/use-current-user'
import { useInventory } from '#/features/shop/hooks/use-inventory'
import { shieldCount } from '#/features/shop/lib/shield'
import { SoundToggle } from '#/features/shop/components/sound-toggle'
import { useScoreDisplay } from '#/features/shop/hooks/use-score-display'
import { useThrowSound } from '#/features/shop/hooks/use-throw-sound'
import { useActivateShield } from '../hooks/use-activate-shield'
import { useMatch } from '../hooks/use-match'
import { withLiveColors } from '../lib/live-colors'
import { useMatchChannel } from '../hooks/use-match-channel'
import { useSetStarter } from '../hooks/use-set-starter'
import { useSetTurn } from '../hooks/use-set-turn'
import { useSubmitVisit } from '../hooks/use-submit-visit'
import { useUndoVisit } from '../hooks/use-undo-visit'
import type { BoardView } from '../lib/board-view'
import { turnRows } from '../lib/history'
import { STATUS } from '../lib/match-labels'
import { standings } from '../lib/match-state'
import { matchStats } from '../lib/match-stats'
import { leaderOf, STAT_TILES } from '../lib/stats-tiles'
import { toVisitPayload } from '../lib/to-visit-input'
import type { Visit } from '../lib/visit-input'
import { SimulationButton, SimulationDialog } from '#/features/match-sim/components/simulation-dialog'

/** /match/$matchId: az élő meccs. Az állást a szerver-visszaigazolt állapot adja, a pontbevitel a felhasználó saját módjában. */
export function MatchPage({ matchId }: { matchId: string }) {
  const { data: raw, isPending, error, refetch } = useMatch(matchId)
  // A csapatszín a játékosok élő színéből jön (a settingsben átállított szín a régi meccseken is látszik)
  const m = useMemo(() => (raw ? withLiveColors(raw) : undefined), [raw])
  useMatchChannel(matchId)
  const submit = useSubmitVisit(matchId)
  const undo = useUndoVisit(matchId)
  const starter = useSetStarter(matchId)
  const turnSwitch = useSetTurn(matchId)
  const activateShield = useActivateShield(matchId)
  const { authUser } = useCurrentUser()
  const inventory = useInventory()
  const [view, setView] = useState<BoardView>('score')
  const [chart, setChart] = useState(false)
  const [resultOpen, setResultOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [betsOpen, setBetsOpen] = useState(false)
  const [simOpen, setSimOpen] = useState(false)

  // Memo: a körök és a statisztika csak új körnél számolódnak újra
  const rows = useMemo(() => (m ? turnRows(m) : []), [m])
  const stats = useMemo(() => (m ? matchStats(m) : null), [m])

  // Új kör / visszavonás után egy kört újra beírható (a hibás bevitel nyitva hagyja a panelt)
  const lastSeq = useRef(0)
  useEffect(() => {
    lastSeq.current = m?.version ?? 0
  }, [m?.version])

  // Sima dobás hangja: új kör érkezésekor (nálam és realtime-ban a nézőknél is) szól a dobó felvett hangja.
  // Nem szól az első betöltéskor, visszavonáskor, 180-nál, kiszállásnál és bustnál (ezek külön eseményt kapnak majd).
  const playThrow = useThrowSound()
  const seenVisits = useRef<number | null>(null)
  useEffect(() => {
    if (!m) return
    const n = rows.length
    const prev = seenVisits.current
    seenVisits.current = n
    if (prev === null || n <= prev) return
    const last = rows[n - 1]
    if (!last || last.checkout || last.score === 180 || last.score === 0) return
    playThrow(m.teams.flatMap((t) => t.players).find((p) => p.id === last.playerId)?.userId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length])

  // Nagy pontszám: új kör érkezésekor (nálam és realtime-ban a nézőknél is) a dobó felvett "Score display" tétele jelenik meg, mindenkinél.
  // Nem jelenik meg az első betöltéskor, visszavonáskor, ha a "Big score" beállítás ki van kapcsolva, 0 pontnál, és a meccs végén (ott a victory effekt megy).
  const scoreDisplay = useScoreDisplay()
  const seenDisplayVisits = useRef<number | null>(null)
  useEffect(() => {
    if (!m) return
    const n = rows.length
    const prev = seenDisplayVisits.current
    seenDisplayVisits.current = n
    if (prev !== null && n < prev) scoreDisplay.cancel()
    if (prev === null || n <= prev) return
    const last = rows[n - 1]
    if (!last || last.score === 0 || !m.game.celebrate || m.status === 'ENDED') return
    scoreDisplay.run(m.teams.flatMap((t) => t.players).find((p) => p.id === last.playerId)?.userId, last.score)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length])

  // Belépők: a meccs elején (még nem dobtak, és ezt a meccset ebben a böngészőben még nem játszottuk le) a játékosok felvett belépő animációi
  // egymás után lejátszódnak, mindenkinél, aki az oldalt éppen megnyitja. Kattintásra átugorható; újratöltésnél nem ismétlődik.
  const entrances = useEntrances()
  const entranceChecked = useRef(false)
  useEffect(() => {
    if (!m || entranceChecked.current) return
    entranceChecked.current = true
    if (m.status !== 'ONGOING' || rows.length > 0) return
    const key = `entrance-seen:${matchId}`
    try {
      if (localStorage.getItem(key)) return
      localStorage.setItem(key, '1')
    } catch {
      /* a tárolás nem elérhető: ilyenkor is lejátszódik, csak újratöltésnél ismétlődhet */
    }
    void entrances.run(m.teams.flatMap((t) => t.players.map((p) => ({ userId: p.userId ?? null, title: p.name, subtitle: t.name, color: t.color }))))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m !== undefined])

  // A meccs vége (amit ebben az oldalban látunk lezárulni) megnyitja az összegzést; visszavonásnál becsukódik
  // Előtte a záró dobást dobó játékos victory effektje játszódik le (ha van), utána nyílik az összegzés
  const status = m?.status
  const prevStatus = useRef(status)
  const victory = useVictory()
  const endToken = useRef(0)
  useEffect(() => {
    if (prevStatus.current === 'ONGOING' && status === 'ENDED' && m) {
      const token = ++endToken.current
      const closing = [...rows].reverse().find((r) => r.checkout)
      const player = closing ? m.teams.flatMap((t) => t.players).find((p) => p.id === closing.playerId) : undefined
      const team = m.teams.find((t) => t.id === m.winnerTeamId)
      void victory
        .run({ userId: player?.userId ?? null, title: team?.name ?? player?.name ?? 'Winner', subtitle: player ? `Checkout by ${player.name}` : undefined, color: team?.color ?? '#F59E0B' })
        .then(() => { if (endToken.current === token) setResultOpen(true) })
    }
    if (status !== 'ENDED') {
      endToken.current++
      setResultOpen(false)
      victory.finish()
    }
    prevStatus.current = status
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  if (isPending) return <PageSpinner />

  if (error || !m || !stats) {
    const gone = MatchError.is(error) && error.code === 'NOT_FOUND'
    return (
      <div className="clubs mx-auto w-full max-w-xl">
        <div className="mt-box bg-card p-10 text-center">
          <p className="text-4xl font-black uppercase tracking-tight">{gone ? 'No such match' : 'Could not load'}</p>
          <p className="mt-3 font-semibold text-muted-foreground">
            {gone ? "This match doesn't exist, or you don't have access to it." : (error?.message ?? 'Something went wrong.')}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/" className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-5 py-3 font-black uppercase text-foreground no-underline">
              <ArrowLeft className="size-4" strokeWidth={3} /> Home
            </Link>
            {!gone && (
              <button type="button" onClick={() => refetch()} className="mt-box-sm mt-press bg-warning px-5 py-3 font-black uppercase text-[#1F2937]">
                Try again
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const statusInfo = STATUS[m.status]
  const table = standings(m)
  const leaders = Object.fromEntries(STAT_TILES.map((t) => [t.key, leaderOf(t, stats.teams)]))
  const state = m.state
  const throwingId = state && m.status === 'ONGOING' ? state.currentTeamId : null
  const throwing = m.teams.find((t) => t.id === throwingId) ?? null
  const throwerId = throwing ? state?.currentPlayerId : null
  const thrower = throwing?.players.find((p) => p.id === throwerId) ?? null
  const toWin = legsToWin(m.structure)
  const live = m.status === 'ONGOING'
  const canControl = m.canScore && live
  const busy = submit.isPending || undo.isPending || starter.isPending || turnSwitch.isPending
  const throwingRemaining = throwing ? (table.get(throwing.id)?.remaining ?? null) : null
  const lastVisit = throwing ? ([...m.turns].reverse().find((x) => x.teamId === throwing.id)?.score ?? null) : null
  const canUndo = m.canScore && m.turns.length > 0 && !busy
  // Mindenki a saját módját használja: a dobó játékos beállítása számít, vendégnél a belépett user módja.
  const entryMode = thrower?.user?.scoreEntry ?? m.viewerScoreEntry

  const onError = (e: Error) => toast.error(e.message)

  const save = async (v: Visit) => {
    if (throwingRemaining === null) return
    try {
      await submit.mutateAsync(toVisitPayload(v, throwingRemaining))
    } catch (e) {
      onError(e as Error)
      throw e
    }
  }

  // 3–4 csapatnál a kártyáknak minimum magasságuk van: ha nem fér ki, a csapatok területe belül görgethető.
  const many = m.teams.length > 2
  // Páratlan csapatszámnál (3) az utolsó kártya két oszlopon át, teljes szélességben jelenik meg.
  const oddLast = m.teams.length % 2 === 1 ? m.teams.length - 1 : -1

  return (
    <div className="flex h-[calc(100dvh-5rem)] w-full flex-col gap-4 overflow-hidden px-5">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/" className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-3 py-2 text-sm font-black uppercase text-foreground no-underline">
          <ArrowLeft className="size-4" strokeWidth={3} /> Home
        </Link>
        <span className={cn('inline-flex items-center gap-1.5 border-2 border-[var(--mt-ink)] px-2 py-1 text-xs font-black uppercase', statusInfo.className)}>
          {live && <span className="size-2 animate-pulse rounded-full bg-[#1F2937]" />}
          {statusInfo.label}
        </span>
        {m.club && (
          <Link
            to="/clubs/$clubId"
            params={{ clubId: m.club.id }}
            className="border-2 border-[var(--mt-ink)] px-2 py-1 text-xs font-black uppercase no-underline"
            style={{ background: m.club.color, color: onColor(m.club.color) }}
          >
            {m.club.name}
          </Link>
        )}
        {!m.canScore && (
          <span className="inline-flex items-center gap-1.5 border-2 border-[var(--mt-ink)] bg-card px-2 py-1 text-xs font-black uppercase text-foreground">
            <Eye className="size-4" strokeWidth={3} /> Watching
          </span>
        )}
        {canControl && !state && (
          <span className="border-2 border-[var(--mt-ink)] bg-warning px-2 py-1 text-xs font-black uppercase text-[#1F2937]">
            Tap a team to pick who throws first
          </span>
        )}

        <button
          type="button"
          onClick={() => setChart((c) => !c)}
          aria-pressed={chart}
          className={cn('mt-box-sm mt-press inline-flex items-center gap-2 px-3 py-2 text-sm font-black uppercase', chart ? 'bg-warning text-[#1F2937]' : 'bg-card text-foreground')}
        >
          <BarChart3 className="size-4" strokeWidth={3} /> Visits
        </button>
        <SimulationButton onClick={() => setSimOpen(true)} />
        <button type="button" onClick={() => setBetsOpen(true)} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-3 py-2 text-sm font-black uppercase text-foreground">
          <Dices className="size-4" strokeWidth={3} /> Bets
        </button>

        <SoundToggle />

        {m.status === 'ENDED' && m.winnerTeamId && (
          <button type="button" onClick={() => setResultOpen(true)} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-3 py-2 text-sm font-black uppercase text-[#1F2937]">
            <Trophy className="size-4" strokeWidth={3} /> Result
          </button>
        )}

        <div className="ml-auto">
          <MatchBar
            match={m}
            legNumber={state?.legNumber ?? 1}
            view={view}
            onView={setView}
            isPlayer={m.canScore}
            canUndo={canUndo}
            onUndo={() => undo.mutate(undefined, { onError })}
            onSettings={canControl ? () => setSettingsOpen(true) : undefined}
          />
        </div>
      </div>

      {chart && <VisitsChart match={m} rows={rows} />}

      <div className={cn('min-h-0 flex-1', many && 'overflow-y-auto', chart && 'hidden')}>
        <div className={cn('grid gap-4 lg:grid-cols-2', many ? 'min-h-full auto-rows-[minmax(26rem,1fr)]' : 'h-full auto-rows-[minmax(0,1fr)]')}>
          {m.teams.map((t, i) => {
            const standing = table.get(t.id)
            if (!standing) return null
            return (
              <div key={t.id} className={cn('h-full min-h-0 min-w-0', i === oddLast && 'lg:col-span-2')}>
                <TeamPanel
                  index={i}
                  team={t}
                  legsToWin={toWin}
                  setsToWin={m.structure.setsToWin}
                  standing={standing}
                  stats={stats}
                  view={view}
                  rows={rows.filter((r) => r.teamId === t.id)}
                  currentLegId={state ? `leg-${state.legNumber}` : null}
                  isLeader={(key) => leaders[key] === t.id}
                  isCurrent={t.id === throwingId}
                  currentPlayerId={state?.teams.find((x) => x.id === t.id)?.players[state.teams.find((x) => x.id === t.id)?.cursor ?? 0] ?? null}
                  won={m.winnerTeamId === t.id}
                  canPickStarter={canControl && !state}
                  onPickStarter={() => starter.mutate(t.id, { onError })}
                  canSwitch={canControl && !!state && !busy}
                  onSwitch={(playerId) => turnSwitch.mutate({ teamId: t.id, playerId }, { onError })}
                  outMode={m.game.outMode}
                  shield={live && authUser ? { viewerId: authUser.id, count: shieldCount(inventory.data), pending: activateShield.isPending, onUse: (playerId) => activateShield.mutate(playerId, { onError }) } : undefined}
                />
              </div>
            )
          })}
        </div>
      </div>

      {canControl && throwing && thrower && throwingRemaining !== null && (
        <ScoreEntry
          mode={entryMode}
          remaining={throwingRemaining}
          outMode={m.game.outMode}
          lastVisit={lastVisit}
          enabled={!chart}
          askCheckout={m.game.askCheckout}
          onSubmit={save}
        />
      )}
      {simOpen && <SimulationDialog matchId={matchId} match={m} stats={stats} onClose={() => setSimOpen(false)} />}
      {betsOpen && <MatchBetsDialog matchId={matchId} teams={m.teams.map((t) => ({ id: t.id, name: t.name, color: t.color, players: t.players.map((p) => ({ id: p.id, name: p.name })) }))} onClose={() => setBetsOpen(false)} />}

      {settingsOpen && live && <MatchSettingsDialog match={m} onClose={() => setSettingsOpen(false)} />}

      {scoreDisplay.show && <ScoreDisplayOverlay key={scoreDisplay.show.id} score={scoreDisplay.show.score} itemId={scoreDisplay.show.itemId} onDone={scoreDisplay.finish} />}
      {entrances.show && <EntranceOverlay key={entrances.show.userId} fxId={entrances.show.fxId} title={entrances.show.title} subtitle={entrances.show.subtitle} color={entrances.show.color} onDone={entrances.finish} />}
      {victory.show && <VictoryOverlay fxId={victory.show.fxId} title={victory.show.title} subtitle={victory.show.subtitle} color={victory.show.color} onDone={victory.finish} />}
      {m.status === 'ENDED' && resultOpen && <MatchResult match={m} rows={rows} stats={stats} onClose={() => setResultOpen(false)} />}
    </div>
  )
}