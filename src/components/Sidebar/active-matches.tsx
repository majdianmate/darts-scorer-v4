import { Link } from '@tanstack/react-router'
import { useActiveMatches } from '#/features/matches/hooks/use-active-matches'

const time = (d: Date | string) => new Date(d).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })

/** A sidebar "Quick" blokkja: a user élő meccsei listában (összecsukva: egy-egy jelző). */
export function ActiveMatches({ collapsed, onNavigate }: { collapsed: boolean; onNavigate: () => void }) {
  const { data = [] } = useActiveMatches()

  if (collapsed) {
    return (
      <div className="flex flex-col gap-2">
        {data.map((m) => (
          <Link
            key={m.id}
            to="/matches/$matchId"
            params={{ matchId: m.id }}
            onClick={onNavigate}
            title={m.teams.map((t) => t.name).join(' vs ')}
            className="sb-focus sb-press-sm flex h-11 flex-col items-center justify-center gap-1 rounded-[2px] border-[3px] border-[var(--sb-ink)] bg-background"
          >
            <span className="size-2 animate-pulse rounded-full bg-primary" />
            <span className="flex gap-0.5">
              {m.teams.map((t) => <span key={t.id} className="size-2 rounded-[1px]" style={{ background: t.color }} />)}
            </span>
          </Link>
        ))}
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {data.map((m) => (
        <li key={m.id}>
          <Link
            to="/matches/$matchId"
            params={{ matchId: m.id }}
            onClick={onNavigate}
            className="sb-focus sb-press-sm block rounded-[2px] border-[3px] border-[var(--sb-ink)] bg-background p-2.5 shadow-[var(--sb-hard)]"
          >
            <span className="sb-label flex items-center gap-1.5 text-[9px] tracking-[0.2em] text-muted-foreground">
              <span className="size-2 shrink-0 animate-pulse rounded-full bg-primary" />
              <span className="truncate">LIVE · {time(m.startedAt)}{m.club ? ` · ${m.club.name}` : ''}</span>
            </span>
            <span className="mt-2 flex flex-col gap-1">
              {m.teams.map((t) => (
                <span key={t.id} className="flex items-center gap-2 text-sm font-black">
                  <span className="size-3 shrink-0 rounded-[2px] border-2 border-[var(--sb-ink)]" style={{ background: t.color }} />
                  <span className="truncate">{t.name}</span>
                </span>
              ))}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}