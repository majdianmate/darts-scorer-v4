import { useState } from 'react'
import { toast } from 'sonner'
import { cn } from '#/lib/utils'
import { FormAlert } from '#/features/auth/components/form-alert'
import { useAcceptRequest, useBlockUser, useCancelRequest, useDeclineRequest } from '../hooks/use-friend-mutations'
import { useIncomingRequests, useOutgoingRequests } from '../hooks/use-friends'
import type { FriendEntry } from '../types/friend.types'
import { Sheet, SheetHeader } from './sheet'

type Tab = 'incoming' | 'sent'
const stubBtn = 'r-press w-full border-[3px] border-foreground py-2 text-lg font-black uppercase shadow-[3px_3px_0_var(--jet)] disabled:opacity-50'
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?'

export function InvitesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="Invites" widthClass="max-w-2xl">
      <SheetHeader title="Invites" onClose={onClose} tone="bg-brand-deep" />
      <Content />
    </Sheet>
  )
}

function Content() {
  const [tab, setTab] = useState<Tab>('incoming')
  const { data: incoming = [] } = useIncomingRequests()
  const { data: sent = [] } = useOutgoingRequests()
  const accept = useAcceptRequest()
  const decline = useDeclineRequest()
  const cancel = useCancelRequest()
  const block = useBlockUser()
  const [blocking, setBlocking] = useState<string | null>(null)
  const error = accept.error ?? decline.error ?? cancel.error ?? block.error
  const busy = accept.isPending || decline.isPending || cancel.isPending || block.isPending
  const list = tab === 'incoming' ? incoming : sent

  const tabBtn = (id: Tab, label: string, count: number) => (
    <button type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
      className={cn('r-press flex-1 border-[3px] border-foreground px-4 py-3 text-left shadow-[4px_4px_0_var(--jet)]', tab === id ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground')}>
      <span className="display block text-sm">{label}</span>
      <span className="display block text-5xl">{count}</span>
    </button>
  )

  const ticket = (e: FriendEntry, i: number) => (
    <li key={e.requestId} className="r-rise drop-shadow-[6px_6px_0_var(--foreground)]" style={{ animationDelay: `${i * 70}ms` }}>
      <div className="perforated flex bg-foreground p-[3px]">
        <div className="perforated flex w-full bg-card">
          <div className="flex min-w-0 flex-1 items-center gap-4 p-5">
            <span className="display grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-foreground bg-warning text-2xl text-primary-foreground">
              {e.user.image ? <img src={e.user.image} alt="" className="size-full object-cover" /> : initials(e.user.name)}
            </span>
            <div className="min-w-0">
              <p className="display truncate text-2xl">{e.user.displayName}</p>
              <p className="truncate font-mono text-sm font-bold text-muted-foreground">@{e.user.username}</p>
              <p className="mt-2 text-[10px] font-black tracking-[0.25em] text-muted-foreground">MATCH INVITE • ADMIT ONE</p>
            </div>
          </div>
          <div className="flex w-40 shrink-0 flex-col justify-center gap-2 border-l-[3px] border-dashed border-foreground bg-primary/20 p-3">
            {tab === 'incoming' ? (
              blocking === e.requestId ? (
                <>
                  <button type="button" disabled={busy} className={`${stubBtn} bg-destructive text-white`}
                    onClick={() => { block.mutate(e.user.id); setBlocking(null) }}>Sure?</button>
                  <button type="button" className={`${stubBtn} bg-card text-foreground`} onClick={() => setBlocking(null)}>No</button>
                </>
              ) : (
                <>
                  <button type="button" disabled={busy} className={`${stubBtn} bg-primary text-primary-foreground`}
                    onClick={() => accept.mutate(e.requestId, { onSuccess: () => toast.success(`You and ${e.user.displayName} are now friends`) })}>Accept</button>
                  <button type="button" disabled={busy} className={`${stubBtn} bg-background text-foreground`} onClick={() => decline.mutate(e.requestId)}>Decline</button>
                  <button type="button" disabled={busy} className={`${stubBtn} bg-card text-destructive`} onClick={() => setBlocking(e.requestId)}>Block</button>
                </>
              )
            ) : (
              <>
                <span className="display r-stamp text-center text-xl text-warning">Pending</span>
                <button type="button" disabled={busy} className={`${stubBtn} bg-card text-foreground`} onClick={() => cancel.mutate(e.requestId)}>Cancel</button>
              </>
            )}
          </div>
        </div>
      </div>
    </li>
  )

  return (
    <div className="flex-1 space-y-8 px-5 py-8 md:px-8">
      <div role="tablist" className="flex gap-4">
        {tabBtn('incoming', 'Incoming', incoming.length)}
        {tabBtn('sent', 'Sent', sent.length)}
      </div>
      {error && <FormAlert message={error.message} />}
      {list.length === 0 ? (
        <p className="display py-12 text-center text-3xl text-muted-foreground">
          {tab === 'incoming' ? 'No tickets in the mailbox.' : 'You haven’t thrown any requests.'}
        </p>
      ) : (
        <ul className="space-y-8">{list.map(ticket)}</ul>
      )}
    </div>
  )
}
