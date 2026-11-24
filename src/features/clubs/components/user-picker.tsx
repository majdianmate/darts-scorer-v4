import { useEffect, useState } from 'react'
import { Check, Loader2, Search, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useFriends } from '#/features/friends/hooks/use-friends'
import { useClubUserSearch } from '../hooks/use-club-user-search'
import { avatarTone, initials } from '../lib/colors'

export interface PickedUser { id: string; name: string; displayName: string; username: string; image: string | null }
type Mode = 'friends' | 'find'

interface Props {
  /** Ha meg van adva, a keresés kihagyja a klub tagjait és meghívottjait. */
  clubId?: string
  selected: Map<string, PickedUser>
  onChange: (next: Map<string, PickedUser>) => void
  /** Ezeket (pl. már tagok / meghívottak) a barátlistában is elrejtjük. */
  excludeIds?: Set<string>
}

function useDebounced(value: string, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}

/** Játékos-választó meghíváshoz: FRIENDS (a barátaid) és FIND PLAYERS (globális keresés 3 karaktertől). A kijelölés a két fül között megmarad. */
export function UserPicker({ clubId, selected, onChange, excludeIds }: Props) {
  const [mode, setMode] = useState<Mode>('friends')
  const [term, setTerm] = useState('')
  const debounced = useDebounced(term.trim())
  const { data: friends = [] } = useFriends()
  const search = useClubUserSearch(debounced, clubId)
  const ready = debounced.length >= 3

  const toggle = (u: PickedUser) => {
    const n = new Map(selected)
    n.has(u.id) ? n.delete(u.id) : n.set(u.id, u)
    onChange(n)
  }

  const friendRows: (PickedUser & { isFriend: true })[] = friends
    .map(({ user }) => ({ id: user.id, name: user.name, displayName: user.displayName, username: user.username, image: user.image, isFriend: true as const }))
    .filter((u) => !excludeIds?.has(u.id))
    .filter((u) => { const t = term.trim().toLowerCase(); return !t || u.displayName.toLowerCase().includes(t) || u.username.toLowerCase().includes(t) })
  const hits = ready ? (search.data ?? []).filter((u) => !excludeIds?.has(u.id)) : []
  const rows: (PickedUser & { isFriend: boolean })[] = mode === 'friends' ? friendRows : hits
  const searching = mode === 'find' && ready && (search.isFetching)

  const tab = (id: Mode, label: string) => (
    <button type="button" role="tab" aria-selected={mode === id} onClick={() => { setMode(id); setTerm('') }}
      className={cn('flex-1 px-3 py-2 text-xs font-black uppercase', mode === id ? 'bg-foreground text-background' : 'bg-card')}>{label}</button>
  )

  return (
    <div className="space-y-3">
      {selected.size > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Selected players">
          {[...selected.values()].map((u) => (
            <li key={u.id} className="cl-brut-sm flex items-center gap-2 bg-primary/25 py-1 pl-1 pr-1 text-sm font-bold">
              <Avatar u={u} size="size-6" />{u.displayName}
              <button type="button" onClick={() => toggle(u)} aria-label={`Remove ${u.displayName}`} className="grid size-6 place-items-center hover:bg-muted"><X className="size-3.5" strokeWidth={3} /></button>
            </li>
          ))}
        </ul>
      )}

      <div className="cl-brut-sm bg-card">
        <div role="tablist" className="flex border-b-[3px] border-foreground">{tab('friends', `Friends (${friendRows.length})`)}{tab('find', 'Find players')}</div>
        <label className="flex items-center gap-2 border-b-[3px] border-foreground px-3">
          <Search className="size-5 text-muted-foreground" strokeWidth={3} />
          <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder={mode === 'friends' ? 'Filter your friends' : 'Name or username (min. 3 characters)'}
            aria-label={mode === 'friends' ? 'Filter friends' : 'Search players'} className="w-full bg-transparent py-3 font-bold focus:outline-none" />
          {searching && <Loader2 className="cl-spin size-4 text-muted-foreground" />}
        </label>

        <ul className="max-h-64 overflow-y-auto" aria-live="polite">
          {rows.map((u) => {
            const on = selected.has(u.id)
            return (
              <li key={u.id}>
                <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(u)}
                  className={cn('flex w-full items-center gap-3 border-b-2 border-foreground/20 px-3 py-2 text-left last:border-0', on && 'bg-primary/25')}>
                  <Avatar u={u} size="size-9" />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate">{u.displayName}</b>
                    <span className="block truncate font-mono text-xs text-muted-foreground">@{u.username}</span>
                  </span>
                  {mode === 'find' && u.isFriend && <span className="cl-display shrink-0 border-2 border-foreground bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">Friend</span>}
                  <span className={cn('grid size-6 shrink-0 place-items-center border-[3px] border-foreground', on && 'bg-primary text-primary-foreground')}>{on && <Check className="size-4" strokeWidth={4} />}</span>
                </button>
              </li>
            )
          })}
          {rows.length === 0 && (
            <li className="p-4 text-sm font-semibold text-muted-foreground">
              {mode === 'friends'
                ? friends.length === 0 ? 'No friends yet — switch to “Find players” to look anyone up.' : 'No friend matches.'
                : !ready ? 'Type at least 3 characters to search every player.'
                : search.isError ? search.error.message
                : searching ? 'Searching…' : 'Nobody found.'}
            </li>
          )}
        </ul>
      </div>
    </div>
  )
}

function Avatar({ u, size }: { u: PickedUser; size: string }) {
  return (
    <span className={cn('grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-foreground text-[10px] font-black text-[#1F2937]', size)} style={{ background: avatarTone(u.name) }}>
      {u.image ? <img src={u.image} alt="" className="size-full object-cover" /> : initials(u.name)}
    </span>
  )
}