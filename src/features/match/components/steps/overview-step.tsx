import type { ReactNode } from 'react'
import { SquadIcon } from '#/features/clubs/components/squad-icon'
import { useClubs } from '#/features/clubs/hooks/use-clubs'
import { readableOn, teamNamesOf, throwingOrder, type Draft } from '../../lib/new-match-draft'
import { settingsSources } from '../../lib/new-match-state'
import { membersOf, TEAM_LETTERS, teamBackground, teamElo, type Lookup } from '../../lib/teams'
import { GROUP_ORDER, resolveControl, type Control } from '../../settings/define'
import { GAME_MODES } from '../../settings/game-modes'
import { EloBadge } from '../elo-badge'
import { PlayerAvatar } from '../player-avatar'

/** Egy beállítás értéke olvasható szövegként, a vezérlő leírása szerint. */
function formatValue(control: Control<unknown>, value: unknown): string {
  switch (control.kind) {
    case 'segmented':
      return control.options.find((o) => o.value === value)?.label ?? String(value)
    case 'switch':
      return value ? 'On' : 'Off'
    case 'optionalStepper':
      return typeof value === 'number' ? `${control.prefix ? `${control.prefix} ` : ''}${value}${control.unit ? ` ${control.unit}` : ''}` : 'Off'
    case 'stepper':
      return String(value)
  }
}

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-box-sm bg-card">
    <h3 className="border-b-[3px] border-[var(--mt-ink)] bg-muted px-4 py-2 text-sm font-black uppercase">{title}</h3>
    <div className="p-4">{children}</div>
  </section>
)

/** 4. lépés: összefoglaló – forrás, beállítások, csapatok, dobási sorrend. Minden sor a regiszterekből jön. */
export function OverviewStep({ draft, byKey }: { draft: Draft; byKey: Lookup }) {
  const clubs = useClubs()
  const clubName = draft.kind === 'CLUB' ? (clubs.data?.find((c) => c.id === draft.clubId)?.name ?? 'Club') : null
  const teamNames = teamNamesOf(draft)
  const sources = settingsSources(draft.settings)
  const { startKnown, startIndex, visits } = throwingOrder(draft)
  const starter = draft.settings.match.starter

  const rows = GROUP_ORDER.flatMap((group) =>
    sources.flatMap((src) =>
      src.view.keysOfGroup(group).flatMap((key) => {
        const def = src.view.defs[key]
        if (!def || (def.visible && !def.visible(src.values))) return []
        const control = resolveControl(def.control, { values: src.values, teamNames })
        return [{ id: `${group}-${key}`, label: def.label, value: formatValue(control, src.values[key]) }]
      }),
    ),
  )

  const player = (key: string) => byKey.get(key)
  const startName = teamNames[startIndex]?.trim() || `Team ${TEAM_LETTERS[startIndex]}`

  return (
    <div className="flex flex-col gap-5">
      <Card title="Source">
        <p className="text-lg font-black uppercase">{clubName ? `Club match · ${clubName}` : 'Friends match'}</p>
      </Card>

      <Card title={`Settings · ${GAME_MODES[draft.settings.mode].label}`}>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {rows.map((r) => (
            <div key={r.id} className="flex items-baseline justify-between gap-3 border-b-2 border-dashed border-foreground/20 py-1">
              <dt className="text-xs font-black uppercase text-muted-foreground">{r.label}</dt>
              <dd className="text-sm font-black uppercase">{r.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title="Teams">
        <div className="grid gap-3 sm:grid-cols-2">
          {draft.teams.map((t, i) => (
            <div key={t.id} className="mt-box-sm overflow-hidden bg-background">
              <p className="mt-dots flex items-center gap-2 border-b-[3px] border-[var(--mt-ink)] px-3 py-2 text-sm font-black uppercase" style={{ background: teamBackground(t, byKey), color: t.autoColor && t.players.length > 1 ? '#1F2937' : readableOn(t.color) }}>
                <span className="grid size-6 place-items-center rounded-sm bg-[var(--mt-ink)] text-xs text-white">{TEAM_LETTERS[i]}</span>
                <span className="min-w-0 flex-1 truncate">{t.name.trim() || `Team ${TEAM_LETTERS[i]}`}</span>
                {teamElo(membersOf(t, byKey)) !== null && <span className="shrink-0 font-mono text-xs" title="Average ELO of the registered players">Ø {teamElo(membersOf(t, byKey))}</span>}
                <SquadIcon icon={t.icon} className="size-4 shrink-0" />
              </p>
              <ol className="flex flex-col gap-1.5 p-3">
                {t.players.map((k, idx) => {
                  const c = player(k)
                  return (
                    <li key={k} className="flex items-center gap-2 text-sm font-bold">
                      <span className="w-6 font-mono text-xs text-muted-foreground">{TEAM_LETTERS[i]}{idx + 1}</span>
                      <PlayerAvatar name={c?.name ?? '?'} image={c?.image ?? null} userId={c?.userId} guest={c?.isGuest} size={26} />
                      <span className="min-w-0 flex-1 truncate">{c?.name ?? '?'}</span>
                      {c && !c.isGuest && <EloBadge elo={c.elo} />}
                    </li>
                  )
                })}
              </ol>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Throwing order">
        <p className="mb-3 text-sm font-medium text-muted-foreground">
          {startKnown
            ? `${startName} throws first.`
            : starter === 'RANDOM'
              ? 'The starting team is drawn when the match is created; the order below starts from team A as an example.'
              : 'The starting team is decided by a bull-off when the match starts; the order below starts from team A as an example.'}
        </p>
        <ol className="flex flex-wrap gap-2">
          {visits.map((v, i) => {
            const t = draft.teams[v.teamIndex]
            const c = player(v.playerKey)
            return (
              <li key={`${i}-${v.playerKey}`} className="mt-box-sm flex items-center gap-2 bg-background py-1 pl-2 pr-3 text-xs font-black uppercase">
                <span className="font-mono text-muted-foreground">{i + 1}</span>
                <span className="size-3 border-2 border-[var(--mt-ink)]" style={{ background: t ? teamBackground(t, byKey) : undefined }} />
                <span className="font-mono">{TEAM_LETTERS[v.teamIndex]}{v.index + 1}</span>
                {c?.name ?? '?'}
              </li>
            )
          })}
        </ol>
      </Card>
    </div>
  )
}
