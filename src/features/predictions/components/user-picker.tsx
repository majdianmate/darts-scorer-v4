import { useMemo, useState } from 'react'
import { UserAvatar } from '#/features/auth/components/user-avatar'
import { cn } from '#/lib/utils'
import type { PredictionUser } from '../lib/types'

interface Props {
  users: PredictionUser[]
  /** A kijelölt felhasználók színe (azonosító szerint). */
  colors: ReadonlyMap<string, string>
  max: number
  onToggle: (id: string) => void
}

/** A felhasználók listája: rákattintva ki / be lehet jelölni őket (mindegyik saját színt kap). */
export function UserPicker({ users, colors, max, onToggle }: Props) {
  const [query, setQuery] = useState('')
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? users.filter((u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q)) : users
  }, [users, query])
  const full = colors.size >= max

  return (
    <section className="brut space-y-3 rounded-2xl bg-card p-4" aria-label="Users">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-black uppercase">Users</h2>
        <span className="font-mono text-xs text-muted-foreground">{colors.size} / {max} selected</span>
      </div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name"
        aria-label="Search users"
        className="brut-sm w-full rounded-xl bg-background px-3 py-2 text-sm"
      />
      <ul className="max-h-[60vh] space-y-2 overflow-y-auto pr-1">
        {shown.map((u) => {
          const color = colors.get(u.id)
          const blocked = !color && full
          return (
            <li key={u.id}>
              <button
                type="button"
                aria-pressed={!!color}
                disabled={blocked}
                onClick={() => onToggle(u.id)}
                className={cn('brut-sm brut-press flex w-full items-center gap-3 rounded-xl bg-card px-3 py-2 text-left', color && 'bg-muted')}
                style={color ? { boxShadow: `4px 4px 0 ${color}` } : undefined}
              >
                <span className="size-3.5 shrink-0 rounded-full border-2 border-foreground" style={{ background: color ?? 'transparent' }} aria-hidden />
                <UserAvatar user={{ displayName: u.name, image: u.image }} className="size-8" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{u.name}</span>
                  <span className="block truncate font-mono text-[11px] text-muted-foreground">@{u.username}</span>
                </span>
                <span className="shrink-0 text-right font-mono text-[11px] text-muted-foreground">
                  {u.matches} m<br />
                  {u.matches ? `${Math.round((u.wins / u.matches) * 100)}%` : '–'}
                </span>
              </button>
            </li>
          )
        })}
        {shown.length === 0 && <li className="text-sm text-muted-foreground">No user found.</li>}
      </ul>
    </section>
  )
}
