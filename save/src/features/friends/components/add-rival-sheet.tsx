import { useState } from 'react'
import { toast } from 'sonner'
import { Dartboard } from '#/features/auth/components/dartboard'
import { FormAlert } from '#/features/auth/components/form-alert'
import { useDebouncedValue } from '../hooks/use-debounced-value'
import { useAcceptRequest, useSendRequest } from '../hooks/use-friend-mutations'
import { useUserSearch } from '../hooks/use-friends'
import type { SearchResult } from '../types/friend.types'
import { DartArt } from './art'
import { Sheet, SheetHeader } from './sheet'

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?'
const actionBtn = 'r-brut r-press flex w-full items-center justify-center gap-2 py-3 text-xl font-black uppercase'

export function AddRivalSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="Add a rival">
      <SheetHeader title="Add a rival" onClose={onClose} tone="bg-warning" />
      <Content />
    </Sheet>
  )
}

function Content() {
  const [term, setTerm] = useState('')
  const query = useDebouncedValue(term.trim(), 300)
  const { data: results, isFetching } = useUserSearch(query)
  const send = useSendRequest()
  const accept = useAcceptRequest()
  const [justSent, setJustSent] = useState<string | null>(null)
  const error = send.error ?? accept.error

  const throwRequest = (r: SearchResult) =>
    send.mutate(r.user.id, { onSuccess: () => { setJustSent(r.user.id); toast.success(`Request sent to ${r.user.displayName}`) } })

  const action = (r: SearchResult) => {
    switch (r.relation) {
      case 'none':
        return justSent === r.user.id ? (
          <div className="r-pop display r-brut bg-primary py-3 text-center text-2xl text-primary-foreground">Sent!</div>
        ) : (
          <button type="button" disabled={send.isPending} onClick={() => throwRequest(r)} className={`${actionBtn} bg-warning text-primary-foreground shadow-[4px_4px_0_var(--jet)]`}>
            <DartArt className="size-6" /> Throw request
          </button>
        )
      case 'sent':
        return <div className="r-stamp display border-4 border-dashed border-warning py-2 text-center text-2xl text-warning">Pending</div>
      case 'received':
        return (
          <button type="button" disabled={accept.isPending} className={`${actionBtn} bg-primary text-primary-foreground shadow-[4px_4px_0_var(--jet)]`}
            onClick={() => accept.mutate(r.requestId!, { onSuccess: () => toast.success(`You and ${r.user.displayName} are now friends`) })}>
            Accept
          </button>
        )
      case 'friends':
        return <div className="display bg-foreground py-3 text-center text-lg text-background">Already on your team</div>
    }
  }

  return (
    <div className="flex-1 px-5 py-8 md:px-10">
      <label htmlFor="rival-search" className="display text-sm text-brand-deep dark:text-primary">Scoreboard search</label>
      <input
        id="rival-search" autoFocus value={term} autoComplete="off"
        onChange={(e) => { setTerm(e.target.value); setJustSent(null); send.reset(); accept.reset() }}
        placeholder="NAME / @USER / EMAIL"
        className="mt-2 w-full border-[3px] border-foreground bg-foreground px-5 py-5 font-mono text-3xl font-black uppercase text-warning outline-none transition-shadow placeholder:text-warning/40 focus:shadow-[10px_10px_0_var(--warning)] md:text-5xl"
      />
      <p className="mt-2 text-sm font-semibold text-muted-foreground">At least 3 characters. An email must match exactly.</p>
      {error && <div className="mt-4"><FormAlert message={error.message} /></div>}

      {query.length < 3 ? (
        <div className="mt-14 grid place-items-center gap-6 text-center">
          <Dartboard className="r-spin-slow w-56 md:w-72" />
          <p className="display max-w-md text-3xl md:text-4xl">Find a rival for your next leg.</p>
        </div>
      ) : !results || (results.length === 0 && isFetching) ? (
        <p className="display mt-14 text-center text-3xl"><span className="r-spin mr-3 inline-block">✦</span>Searching…</p>
      ) : results.length === 0 ? (
        <p className="display mt-14 text-center text-3xl">Nobody on the board.</p>
      ) : (
        <ul className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {results.map((r, i) => (
            <li key={r.user.id} className="r-rise r-brut flex flex-col gap-4 bg-card p-5" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center gap-4">
                <span className="display grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-foreground bg-primary text-2xl text-primary-foreground">
                  {r.user.image ? <img src={r.user.image} alt="" className="size-full object-cover" /> : initials(r.user.name)}
                </span>
                <span className="min-w-0">
                  <span className="display block truncate text-2xl">{r.user.displayName}</span>
                  <span className="block truncate font-mono text-sm font-bold text-muted-foreground">@{r.user.username}</span>
                </span>
              </div>
              {action(r)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
