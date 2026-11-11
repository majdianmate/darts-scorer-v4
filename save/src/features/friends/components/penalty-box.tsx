import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useUnblockUser } from '../hooks/use-friend-mutations'
import { useBlockedUsers } from '../hooks/use-friends'

/** Letiltottak: csak akkor jelenik meg, ha van legalább egy. */
export function PenaltyBox() {
  const { data } = useBlockedUsers()
  const unblock = useUnblockUser()
  const [open, setOpen] = useState(false)
  if (!data || data.length === 0) return null

  return (
    <section className="r-brut mt-20 bg-foreground text-background">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="hatch flex w-full items-center justify-between gap-4 px-5 py-5 text-left md:px-8">
        <span className="display text-3xl md:text-5xl">Penalty box <span className="text-warning">({data.length})</span></span>
        <ChevronDown className={cn('size-8 shrink-0 transition-transform', open && 'rotate-180')} strokeWidth={3} />
      </button>
      <div className={cn('grid transition-[grid-template-rows] duration-300', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')} aria-hidden={!open}>
        <div className="overflow-hidden">
          <ul className="grid gap-4 border-t-[3px] border-background/30 p-5 md:grid-cols-2 md:p-8">
            {data.map((r) => (
              <li key={r.requestId} className="flex items-center justify-between gap-3 border-[3px] border-background/60 p-4">
                <span className="min-w-0">
                  <span className="display block truncate text-2xl">{r.user.displayName}</span>
                  <span className="block truncate font-mono text-sm font-bold opacity-70">@{r.user.username}</span>
                </span>
                <button type="button" tabIndex={open ? 0 : -1} disabled={unblock.isPending} onClick={() => unblock.mutate(r.user.id)}
                  className="r-press border-[3px] border-background bg-background px-4 py-2 text-lg font-black uppercase text-foreground shadow-[3px_3px_0_var(--warning)]">
                  Unblock
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
