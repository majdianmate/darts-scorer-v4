import { useState } from 'react'
import { toast } from 'sonner'
import { Check, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import { FormAlert } from '#/features/auth/components/form-alert'
import { useAcceptClubInvite, useRejectClubInvite, useWithdrawClubInvite } from '../hooks/use-club-mutations'
import { useIncomingClubInvites, useSentClubInvites } from '../hooks/use-clubs'
import { initials } from '../lib/colors'
import { ClubBanner } from './club-banner'
import { Sheet, SheetHeader } from './sheet'

type Tab = 'incoming' | 'sent'
const btn = 'cl-brut-sm cl-press w-full py-2 text-sm font-black uppercase disabled:opacity-50'

export function ClubInvitesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="Club invites" widthClass="max-w-2xl">
      <SheetHeader title="Invites" onClose={onClose} tone="bg-brand-deep" />
      <Content />
    </Sheet>
  )
}

function Content() {
  const [tab, setTab] = useState<Tab>('incoming')
  const { data: incoming = [] } = useIncomingClubInvites()
  const { data: sent = [] } = useSentClubInvites()
  const accept = useAcceptClubInvite()
  const reject = useRejectClubInvite()
  const withdraw = useWithdrawClubInvite()
  const busy = accept.isPending || reject.isPending || withdraw.isPending
  const error = (accept.error ?? reject.error ?? withdraw.error)?.message

  const tabBtn = (id: Tab, label: string, count: number) => (
    <button type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
      className={cn('cl-brut cl-press flex-1 px-4 py-3 text-left', tab === id ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground')}>
      <span className="cl-display block text-sm">{label}</span>
      <span className="cl-display block text-5xl">{count}</span>
    </button>
  )

  return (
    <div className="space-y-6 p-5 md:p-8">
      <div role="tablist" className="flex gap-4">{tabBtn('incoming', 'Incoming', incoming.length)}{tabBtn('sent', 'Sent', sent.length)}</div>
      {error && <FormAlert message={error} />}

      {tab === 'incoming' && (
        incoming.length === 0 ? <Empty text="No invites waiting." /> : (
          <ul className="space-y-6">
            {incoming.map((i, n) => (
              <li key={i.memberId} className="cl-rise cl-brut overflow-hidden bg-card" style={{ animationDelay: `${n * 70}ms` }}>
                <ClubBanner color={i.clubColor} banner={i.clubBanner} name={i.clubName} className="h-16 border-b-[3px] border-foreground" />
                <div className="flex flex-wrap items-center gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="cl-display truncate text-2xl">{i.clubName}</p>
                    <p className="mt-1 truncate font-mono text-xs font-bold text-muted-foreground">
                      {i.memberCount} MEMBERS{i.invitedByName ? ` · INVITED BY ${i.invitedByName.toUpperCase()}` : ''}
                    </p>
                  </div>
                  <div className="grid w-full grid-cols-2 gap-3 sm:w-56">
                    <button type="button" disabled={busy} className={cn(btn, 'bg-primary text-primary-foreground')}
                      onClick={() => accept.mutate(i.memberId, { onSuccess: () => toast.success(`Joined ${i.clubName}`) })}><Check className="mr-1 inline size-4" strokeWidth={4} />Accept</button>
                    <button type="button" disabled={busy} className={cn(btn, 'bg-card')}
                      onClick={() => reject.mutate(i.memberId, { onSuccess: () => toast(`Declined ${i.clubName}`) })}><X className="mr-1 inline size-4" strokeWidth={4} />Decline</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )
      )}

      {tab === 'sent' && (
        sent.length === 0 ? <Empty text="You have no pending invites out there." /> : (
          <ul className="space-y-4">
            {sent.map((s, n) => (
              <li key={s.memberId} className="cl-rise cl-brut flex items-center gap-4 bg-card p-4" style={{ animationDelay: `${n * 70}ms` }}>
                <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-foreground bg-warning font-black text-primary-foreground">
                  {s.image ? <img src={s.image} alt="" className="size-full object-cover" /> : initials(s.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="cl-display truncate text-xl">{s.name}</p>
                  <p className="truncate font-mono text-xs font-bold text-muted-foreground">@{s.username} → {s.clubName}</p>
                </div>
                <button type="button" disabled={busy} className={cn(btn, 'w-auto bg-card px-4')}
                  onClick={() => withdraw.mutate(s.memberId, { onSuccess: () => toast(`Invite to ${s.name} withdrawn`) })}>Withdraw</button>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <p className="cl-brut bg-muted p-8 text-center text-lg font-black uppercase text-muted-foreground">{text}</p>
}

