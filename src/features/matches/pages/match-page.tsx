import { useEffect, useRef, useState } from 'react'
import { useIsMutating } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, BarChart3, Eye, Trophy } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '#/lib/utils'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { ClubError } from '#/features/clubs/errors/club-error'
import { onColor } from '#/features/clubs/lib/colors'
import '#/features/clubs/clubs.css'
import '../matches.css'
import { MatchBar } from '../components/match-bar'
import { MatchResult } from '../components/match-result'
import { MatchSettingsDialog } from '../components/match-settings-dialog'
import { ScoreEntry } from '../components/score-entry'
import { TeamPanel } from '../components/team-panel'
import { VisitsChart } from '../components/visits-chart'
import { useMatch } from '../hooks/use-match'
import { useMe } from '../hooks/use-me'
import { useSetCurrentPlayer } from '../hooks/use-set-current-player'
import { useSetCurrentTeam } from '../hooks/use-set-current-team'
import { useSubmitVisit } from '../hooks/use-submit-visit'
import { useUndoVisit } from '../hooks/use-undo-visit'
import type { BoardView } from '../lib/board-view'
import { turnRows } from '../lib/history'
import {
  currentLeg,
  currentPlayerId,
  currentTeamId,
  legsToWin,
  standings,
} from '../lib/match-state'
import { STATUS, x01Config } from '../lib/match-view'
import { matchStatsView } from '../lib/stats/engine'
import { leaderOf, STAT_TILES } from '../lib/stats-tiles'
import type { Visit } from '../lib/visit-input'

export function MatchPage({ matchId }: { matchId: string }) {
  const { data: m, isPending, error, refetch } = useMatch(matchId)
  const { data: me } = useMe()
  const setTeam = useSetCurrentTeam()
  const setPlayer = useSetCurrentPlayer()
  const submitVisit = useSubmitVisit()
  const undoVisit = useUndoVisit()
  const busy = useIsMutating() > 0
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [view, setView] = useState<BoardView>('score')
  const [chart, setChart] = useState(false)
  const [resultOpen, setResultOpen] = useState(false)

  // A befejező képernyő magától csak akkor nyílik, ha az élő meccs a szemünk előtt ér véget.
  const status = m?.status
  const prevStatus = useRef<string | undefined>(undefined)
  useEffect(() => {
    if (prevStatus.current === 'ONGOING' && status === 'ENDED') setResultOpen(true)
    if (status !== 'ENDED') setResultOpen(false)
    prevStatus.current = status
  }, [status])

  if (isPending) return <PageSpinner />

  if (error || !m) {
    const gone = ClubError.is(error) && error.code === 'NOT_FOUND'
    return (
      <div className="clubs mx-auto w-full max-w-xl">
        <div className="mt-box bg-card p-10 text-center">
          <p className="text-4xl font-black uppercase tracking-tight">
            {gone ? 'No such match' : 'Could not load'}
          </p>
          <p className="mt-3 font-semibold text-muted-foreground">
            {gone
              ? "This match doesn't exist, or you don't have access to it."
              : error?.message}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/matches"
              className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-5 py-3 font-black uppercase text-foreground no-underline"
            >
              <ArrowLeft className="size-4" strokeWidth={3} /> Matches
            </Link>
            {!gone && (
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-box-sm mt-press bg-warning px-5 py-3 font-black uppercase text-[#1F2937]"
              >
                Try again
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const cfg = x01Config(m.gameConfig)
  const statusInfo = STATUS[m.status]
  const table = standings(m)
  const stats = matchStatsView(m)
  const rows = turnRows(m)
  const leaders = Object.fromEntries(
    STAT_TILES.map((t) => [t.key, leaderOf(t, stats.teams)]),
  )
  const leg = currentLeg(m)
  const throwingId = currentTeamId(m)
  const throwing = m.teams.find((t) => t.id === throwingId) ?? null
  const throwerId = throwing ? currentPlayerId(throwing) : null
  const thrower = throwing?.players.find((p) => p.id === throwerId) ?? null
  const toWin = legsToWin(m)
  const live = m.status === 'ONGOING'
  const ended = m.status === 'ENDED' && !!m.winnerTeamId
  const canControl = m.isPlayer && live
  const throwingRemaining = throwing
    ? (table.get(throwing.id)?.remaining ?? null)
    : null
  const lastVisit = throwing
    ? ([...m.turns].reverse().find((x) => x.teamId === throwing.id)?.score ??
      null)
    : null
  const lastTurn = m.turns[m.turns.length - 1]
  const canUndo =
    m.isPlayer && !!lastTurn && !lastTurn.id.startsWith('optimistic') && !busy
  // Mindenki a saját módját használja: a dobó játékos beállítása számít, vendégnél a belépett user módja.
  const entryMode = thrower?.user?.scoreEntry ?? me?.scoreEntry ?? 'TOTAL'

  const onError = (e: Error) => toast.error(e.message)

  const save = (v: Visit, remaining: number) => {
    submitVisit.mutate(
      {
        matchId: m.id,
        turnCount: m.turns.length,
        mode: v.force ? 'FORCE' : v.setRemaining ? 'REMAINING' : 'NORMAL',
        value: v.setRemaining ? remaining - v.score : v.score,
        darts: v.darts,
        // kiszállónál: hány nyíl ment el, és ebből hány a kiszállóra (total mód)
        ...(v.finish ? { finish: v.finish } : {}),
      },
      { onError },
    )
  }

  const undo = () => {
    if (!lastTurn) return
    undoVisit.mutate({ matchId: m.id, turnId: lastTurn.id }, { onError })
  }

  // 3–4 csapatnál a kártyáknak minimum magasságuk van: ha nem fér ki, a csapatok területe belül görgethető.
  const many = m.teams.length > 2
  // Páratlan csapatszámnál (3) az utolsó kártya két oszlopon át, teljes szélességben jelenik meg.
  const oddLast = m.teams.length % 2 === 1 ? m.teams.length - 1 : -1

  return (
    <div className="flex h-[calc(100dvh-5rem)] w-full flex-col gap-4 overflow-hidden px-5">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/matches"
          className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-3 py-2 text-sm font-black uppercase text-foreground no-underline"
        >
          <ArrowLeft className="size-4" strokeWidth={3} /> Matches
        </Link>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 border-2 border-[var(--mt-ink)] px-2 py-1 text-xs font-black uppercase',
            statusInfo.className,
          )}
        >
          {live && (
            <span className="size-2 animate-pulse rounded-full bg-[#1F2937]" />
          )}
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
        {!m.isPlayer && (
          <span className="inline-flex items-center gap-1.5 border-2 border-[var(--mt-ink)] bg-card px-2 py-1 text-xs font-black uppercase text-foreground">
            <Eye className="size-4" strokeWidth={3} /> Watching
          </span>
        )}
        {canControl && !throwing && (
          <span className="border-2 border-[var(--mt-ink)] bg-warning px-2 py-1 text-xs font-black uppercase text-[#1F2937]">
            Tap a team to pick who throws first
          </span>
        )}

        <button
          type="button"
          onClick={() => setChart((c) => !c)}
          aria-pressed={chart}
          className={cn(
            'mt-box-sm mt-press inline-flex items-center gap-2 px-3 py-2 text-sm font-black uppercase',
            chart ? 'bg-warning text-[#1F2937]' : 'bg-card text-foreground',
          )}
        >
          <BarChart3 className="size-4" strokeWidth={3} /> Visits
        </button>
        {ended && (
          <button
            type="button"
            onClick={() => setResultOpen(true)}
            className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-3 py-2 text-sm font-black uppercase text-[#1F2937]"
          >
            <Trophy className="size-4" strokeWidth={3} /> Summary
          </button>
        )}

        <div className="ml-auto">
          <MatchBar
            match={m}
            legNumber={leg?.number ?? 1}
            since={leg?.startedAt ?? m.startedAt}
            until={live ? null : (leg?.endedAt ?? m.endedAt ?? null)}
            view={view}
            onView={setView}
            isPlayer={m.isPlayer}
            canUndo={canUndo}
            onUndo={undo}
            canControl={canControl}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        </div>
      </div>

      {chart && <VisitsChart match={m} />}

      <div className={cn('min-h-0 flex-1', many && 'overflow-y-auto', chart && 'hidden')}>
        <div
          className={cn(
            'grid gap-4 lg:grid-cols-2',
            many ? 'min-h-full auto-rows-[minmax(26rem,1fr)]' : 'h-full auto-rows-[minmax(0,1fr)]',
          )}
        >
          {m.teams.map((t, i) => {
            const standing = table.get(t.id)
            if (!standing) return null
            return (
              <div key={t.id} className={cn('h-full min-h-0 min-w-0', i === oddLast && 'lg:col-span-2')}>
                <TeamPanel
                  index={i}
                  team={t}
                  start={cfg.startingScore}
                  legsToWin={toWin}
                  setsToWin={m.setsToWin}
                  standing={standing}
                  stats={stats}
                  view={view}
                  rows={rows.filter((r) => r.teamId === t.id)}
                  currentLegId={leg?.id ?? null}
                  isLeader={(key) => leaders[key] === t.id}
                  isCurrent={t.id === throwingId}
                  currentPlayerId={currentPlayerId(t)}
                  won={m.winnerTeamId === t.id}
                  canControl={canControl}
                  onSelectTeam={() =>
                    setTeam.mutate({ matchId: m.id, teamId: t.id }, { onError })
                  }
                  onSelectPlayer={(playerId) =>
                    setPlayer.mutate(
                      { matchId: m.id, teamId: t.id, playerId },
                      { onError },
                    )
                  }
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
          outMode={cfg.outMode}
          lastVisit={lastVisit}
          enabled={!settingsOpen && !chart}
          askCheckout={cfg.askCheckout}
          celebrate={cfg.celebrate}
          onSubmit={(v) => save(v, throwingRemaining)}
        />
      )}

      {canControl && (
        <MatchSettingsDialog
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          match={m}
        />
      )}

      {ended && resultOpen && (
        <MatchResult match={m} stats={stats} onClose={() => setResultOpen(false)} />
      )}
    </div>
  )
}