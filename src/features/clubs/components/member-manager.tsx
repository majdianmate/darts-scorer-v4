import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Check, Copy, Crown, Ghost, Lock, Mail, Star, Undo2, User, UserPlus, UserX, Users, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import { FormAlert } from '#/features/auth/components/form-alert'
import {
  useAddGuest, useDemoteMember, useInviteMember, usePromoteMember, useRemoveGuest, useRemoveMember, useTransferLeadership, useWithdrawClubInvite,
} from '../hooks/use-club-mutations'
import { useClubInvites, useClubMembers } from '../hooks/use-clubs'
import { avatarTone, initials } from '../lib/colors'
import { canChangeRoles, canKick, canManageGuest, isRealMember } from '../lib/permissions'
import type { Club, ClubMember, ClubRole } from '../types/club.types'
import { Sheet } from './sheet'
import { UserPicker, type PickedUser } from './user-picker'

type Tab = 'members' | 'invited' | 'guests'
const date = (d: Date) => new Date(d).toISOString().slice(0, 10)

export function MemberManager({ open, onClose, club }: { open: boolean; onClose: () => void; club: Club }) {
  return (
    <Sheet open={open} onClose={onClose} label="Member manager" widthClass="max-w-xl">
      <header className="cl-hatch-bg sticky top-0 z-10 flex items-start justify-between gap-4 border-b-[3px] border-foreground bg-card px-5 py-4">
        <div className="min-w-0">
          <span className="cl-display inline-block bg-foreground px-2 py-1 font-mono text-[10px] text-background">{club.name}</span>
          <h2 className="cl-display mt-2 text-3xl md:text-4xl">Member manager</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="cl-brut-sm cl-press grid size-11 shrink-0 place-items-center bg-warning text-[#1F2937]"><X className="size-5" strokeWidth={4} /></button>
      </header>
      {open && <Content club={club} />}
    </Sheet>
  )
}

const small = 'cl-brut-sm cl-press inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-black uppercase'

function Avatar({ name, image, dashed }: { name: string; image: string | null; dashed?: boolean }) {
  return (
    <span className={cn('grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-foreground font-black text-[#1F2937]', dashed && 'border-dashed')} style={{ background: avatarTone(name) }}>
      {image ? <img src={image} alt="" className="size-full object-cover" /> : initials(name)}
    </span>
  )
}

const STAMP: Record<ClubRole, { label: string; Icon: typeof Crown; cls: string }> = {
  LEADER: { label: 'Leader', Icon: Crown, cls: 'bg-warning text-[#1F2937]' },
  CAPTAIN: { label: 'Captain', Icon: Star, cls: 'bg-brand-deep text-white' },
  MEMBER: { label: 'Member', Icon: User, cls: 'bg-primary text-[#1F2937]' },
  GUEST: { label: 'Guest', Icon: Ghost, cls: 'border-dashed bg-card text-[#1F2937]' },
}
function Stamp({ role }: { role: ClubRole }) {
  const s = STAMP[role]
  return <span className={cn('cl-display inline-flex shrink-0 -rotate-3 items-center gap-1 border-2 border-foreground px-1.5 py-0.5 text-[10px]', s.cls)}><s.Icon className="size-3" strokeWidth={3} />{s.label}</span>
}

/** Jegy-szerű sor: bal oldalt az adatok, szaggatott vonal után a műveletek. */
function Ticket({ left, right, dashed }: { left: React.ReactNode; right?: React.ReactNode; dashed?: boolean }) {
  return (
    <li className={cn('flex items-stretch bg-card', dashed ? 'border-[3px] border-dashed border-foreground' : 'cl-brut-sm')}>
      <div className="flex min-w-0 flex-1 items-center gap-3 p-3">{left}</div>
      {right && <div className="flex shrink-0 items-center gap-2 border-l-2 border-dashed border-foreground p-3">{right}</div>}
    </li>
  )
}

function Content({ club }: { club: Club }) {
  const me = club.myRole
  const [tab, setTab] = useState<Tab>('members')
  const [inviting, setInviting] = useState(false)
  const { data: all = [] } = useClubMembers(club.id)
  const { data: pending = [] } = useClubInvites(club.id)
  const members = all.filter((m) => !m.isGuest)
  const guests = all.filter((m) => m.isGuest)
  const allowed = isRealMember(me)

  const tile = (id: Tab, label: string, n: number, Icon: typeof Users) => (
    <button type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
      className={cn('cl-brut-sm cl-press relative flex flex-col items-start gap-1 px-3 py-3 text-left', tab === id ? 'bg-foreground text-background' : 'bg-card')}>
      <Icon className="size-4" strokeWidth={2.5} />
      <span className="cl-display text-4xl">{n}</span>
      <span className="text-[11px] font-black uppercase">{label}</span>
      <span className="absolute right-[-2px] top-1/2 size-2.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-background" aria-hidden />
    </button>
  )

  return (
    <div className="space-y-5 p-5">
      <button type="button" onClick={() => allowed && setInviting((v) => !v)} aria-disabled={!allowed} title={allowed ? undefined : 'Guests can’t invite people'}
        className={cn('cl-brut-sm flex w-full items-center justify-center gap-2 bg-warning py-3 font-black uppercase text-[#1F2937]', allowed ? 'cl-press' : 'cl-locked')}
        style={{ boxShadow: '4px 4px 0 var(--cl-ink)' }}>
        {allowed ? <UserPlus className="size-5" strokeWidth={3} /> : <Lock className="size-5" strokeWidth={3} />}{inviting ? 'Close invite list' : 'Invite friends'}
      </button>
      {inviting && <InvitePanel club={club} onDone={() => setInviting(false)} />}

      <div role="tablist" className="grid grid-cols-3 gap-3">
        {tile('members', 'Members', members.length, Users)}
        {tile('invited', 'Invited', pending.length, Mail)}
        {tile('guests', 'Guests', guests.length, Ghost)}
      </div>

      {tab === 'members' && <MembersTab club={club} members={members} />}
      {tab === 'invited' && <InvitedTab club={club} />}
      {tab === 'guests' && <GuestsTab club={club} guests={guests} />}
    </div>
  )
}

function InvitePanel({ club, onDone }: { club: Club; onDone: () => void }) {
  const { data: members = [] } = useClubMembers(club.id)
  const { data: pending = [] } = useClubInvites(club.id)
  const invite = useInviteMember()
  const [picked, setPicked] = useState<Map<string, PickedUser>>(new Map())
  const taken = useMemo(() => new Set([...members.map((m) => m.userId), ...pending.map((p) => p.userId)].filter((x): x is string => !!x)), [members, pending])

  const send = async () => {
    const ids = [...picked.keys()]
    const res = await Promise.allSettled(ids.map((userId) => invite.mutateAsync({ userId, clubId: club.id })))
    const ok = res.filter((r) => r.status === 'fulfilled').length
    const fail = res.length - ok
    if (ok) toast.success(`${ok} invite${ok === 1 ? '' : 's'} sent`)
    if (fail) toast.error(`${fail} invite${fail === 1 ? '' : 's'} failed`)
    setPicked(new Map())
    if (!fail) onDone()
  }

  return (
    <div className="space-y-3">
      <UserPicker clubId={club.id} selected={picked} onChange={setPicked} excludeIds={taken} />
      <button type="button" onClick={send} disabled={picked.size === 0 || invite.isPending} className="cl-brut-sm cl-press w-full bg-primary py-3 font-black uppercase text-primary-foreground">
        {invite.isPending ? 'Sending…' : `Send invites${picked.size ? ` (${picked.size})` : ''}`}
      </button>
    </div>
  )
}

const GROUPS: { role: ClubRole; label: string }[] = [{ role: 'LEADER', label: 'Leader' }, { role: 'CAPTAIN', label: 'Captains' }, { role: 'MEMBER', label: 'Members' }]

function MembersTab({ club, members }: { club: Club; members: ClubMember[] }) {
  const me = club.myRole
  const promote = usePromoteMember()
  const demote = useDemoteMember()
  const kick = useRemoveMember()
  const transfer = useTransferLeadership()
  const [asking, setAsking] = useState<{ id: string; kind: 'kick' | 'crown' } | null>(null)
  const busy = promote.isPending || demote.isPending || kick.isPending || transfer.isPending
  const error = (promote.error ?? demote.error ?? kick.error ?? transfer.error)?.message
  const vars = (m: ClubMember) => ({ memberId: m.memberId, clubId: club.id })
  const done = (msg: string) => ({ onSuccess: () => { setAsking(null); toast.success(msg) } })

  return (
    <div className="space-y-6">
      {error && <FormAlert message={error} />}
      {GROUPS.map(({ role, label }) => {
        const list = members.filter((m) => m.role === role)
        if (!list.length) return null
        return (
          <section key={role}>
            <h3 className="cl-display mb-3 text-base">{label} <span className="font-mono text-sm font-bold text-muted-foreground">({list.length})</span></h3>
            <ul className="space-y-3">
              {list.map((m) => {
                const isMe = m.memberId === club.myMemberId
                const sure = asking?.id === m.memberId ? asking.kind : null
                const kickable = !isMe && canKick(me, m.role)
                const roleLocked = !canChangeRoles(me)
                return (
                  <Ticket key={m.memberId}
                    left={<>
                      <Avatar name={m.name} image={m.image} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold">{m.name}{isMe && <span className="ml-1 font-mono text-[11px] font-bold text-muted-foreground">(you)</span>}</p>
                        <p className="truncate font-mono text-[11px] text-muted-foreground">{m.username ? `@${m.username} · ` : ''}joined {date(m.joinedAt)}</p>
                      </div>
                      <Stamp role={m.role} />
                    </>}
                    right={sure ? (
                      <Confirm label={sure === 'kick' ? 'Kick?' : 'Make leader?'} busy={busy} danger={sure === 'kick'} onNo={() => setAsking(null)}
                        onYes={() => sure === 'kick' ? kick.mutate(vars(m), done(`${m.name} was removed`)) : transfer.mutate(vars(m), done(`${m.name} is the new leader`))} />
                    ) : (
                      <>
                        {role !== 'LEADER' && (
                          <div role="group" aria-label="Role" title={roleLocked ? 'Only the leader can change roles' : undefined} className={cn('flex overflow-hidden border-2 border-foreground', roleLocked && 'cl-locked')}>
                            {(['MEMBER', 'CAPTAIN'] as const).map((r) => (
                              <button key={r} type="button" aria-pressed={m.role === r} disabled={busy || roleLocked}
                                onClick={() => m.role !== r && (r === 'CAPTAIN' ? promote : demote).mutate(vars(m), done(r === 'CAPTAIN' ? `${m.name} is now a captain` : `${m.name} is a member again`))}
                                className={cn('px-2 py-1.5 text-[10px] font-black uppercase', m.role === r ? 'bg-brand-deep text-white' : 'bg-card')}>{r}</button>
                            ))}
                          </div>
                        )}
                        {role === 'CAPTAIN' && canChangeRoles(me) && (
                          <button type="button" onClick={() => setAsking({ id: m.memberId, kind: 'crown' })} aria-label={`Make ${m.name} leader`} className={cn(small, 'bg-warning text-[#1F2937]')}><Crown className="size-4" strokeWidth={3} /></button>
                        )}
                        <button type="button" onClick={kickable ? () => setAsking({ id: m.memberId, kind: 'kick' }) : undefined} aria-disabled={!kickable} aria-label={`Kick ${m.name}`}
                          title={kickable ? undefined : isMe ? 'You can’t kick yourself' : 'Captains and leaders only — and only below your rank'}
                          className={cn(small, kickable ? 'bg-card' : 'cl-locked bg-muted')}>
                          {!kickable && <Lock className="size-3.5" strokeWidth={3} />}<UserX className="size-4" strokeWidth={3} /> Kick
                        </button>
                      </>
                    )} />
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function Confirm({ label, onYes, onNo, busy, danger }: { label: string; onYes: () => void; onNo: () => void; busy: boolean; danger?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span className="cl-display text-xs">{label}</span>
      <button type="button" onClick={onNo} aria-label="No" className={cn(small, 'bg-card')}><X className="size-4" strokeWidth={3} /></button>
      <button type="button" onClick={onYes} disabled={busy} aria-label="Yes" className={cn(small, danger ? 'bg-destructive text-white' : 'bg-primary text-primary-foreground')}><Check className="size-4" strokeWidth={4} /></button>
    </div>
  )
}

function InvitedTab({ club }: { club: Club }) {
  const { data: pending = [] } = useClubInvites(club.id)
  const withdraw = useWithdrawClubInvite()
  return (
    <div className="space-y-3">
      {withdraw.error && <FormAlert message={withdraw.error.message} />}
      {pending.length === 0 ? <p className="cl-brut-sm bg-muted p-6 text-center font-black uppercase text-muted-foreground">No pending invites.</p> : (
        <ul className="space-y-3">
          {pending.map((p) => (
            <Ticket key={p.memberId}
              left={<>
                <Avatar name={p.name} image={p.image} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold">{p.name}</p>
                  <p className="truncate font-mono text-[11px] text-muted-foreground">@{p.username} · invited by {p.invitedByName ?? 'someone'} · {date(p.createdAt)}</p>
                </div>
                <span className="cl-display inline-flex shrink-0 -rotate-3 border-2 border-warning px-1.5 py-0.5 text-[10px] text-warning">Pending</span>
              </>}
              right={
                <button type="button" disabled={withdraw.isPending || !p.canWithdraw} title={p.canWithdraw ? undefined : 'Only the sender, captains and the leader can withdraw'}
                  onClick={() => withdraw.mutate(p.memberId, { onSuccess: () => toast(`Invite to ${p.name} withdrawn`) })}
                  className={cn(small, p.canWithdraw ? 'bg-card' : 'cl-locked bg-muted')}>
                  {p.canWithdraw ? <Undo2 className="size-4" strokeWidth={3} /> : <Lock className="size-4" strokeWidth={3} />} Withdraw
                </button>} />
          ))}
        </ul>
      )}
    </div>
  )
}

function GuestsTab({ club, guests }: { club: Club; guests: ClubMember[] }) {
  const me = club.myRole
  const add = useAddGuest()
  const remove = useRemoveGuest()
  const [name, setName] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const [asking, setAsking] = useState<string | null>(null)
  const allowed = isRealMember(me)
  const error = (add.error ?? remove.error)?.message

  const copy = async (code: string) => {
    try { await navigator.clipboard.writeText(code); setCopied(code); setTimeout(() => setCopied((c) => (c === code ? null : c)), 1600) }
    catch { toast.error('Could not copy — select the code manually.') }
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (!n || !allowed) return
    add.mutate({ name: n, clubId: club.id }, { onSuccess: () => { setName(''); toast.success(`${n} added as a guest`) } })
  }

  return (
    <div className="space-y-4">
      {error && <FormAlert message={error} />}
      <form onSubmit={submit} className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} disabled={!allowed} placeholder="Guest name" aria-label="Guest name"
          className="cl-brut-sm min-w-0 flex-1 bg-card px-4 py-2.5 font-bold focus:outline-none focus:ring-4 focus:ring-primary/40 disabled:opacity-50" />
        <button type="submit" disabled={!name.trim() || !allowed || add.isPending} className={cn(small, 'bg-primary px-4 text-primary-foreground')}><UserPlus className="size-4" strokeWidth={3} /> Add</button>
      </form>

      {guests.length === 0 ? <p className="cl-brut-sm bg-muted p-6 text-center font-black uppercase text-muted-foreground">No guests yet.</p> : (
        <ul className="space-y-4">
          {guests.map((g) => {
            const manage = canManageGuest(me, g.joinCode !== null)
            return (
              <li key={g.memberId} className="space-y-3 border-[3px] border-dashed border-foreground bg-card p-3">
                <div className="flex items-center gap-3">
                  <Avatar name={g.name} image={null} dashed />
                  <p className="min-w-0 flex-1 truncate text-sm font-extrabold">{g.name}</p>
                  <Stamp role="GUEST" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {g.joinCode
                    ? <span className="cl-display bg-foreground px-3 py-2 font-mono text-lg tracking-[0.2em] text-background">{g.joinCode}</span>
                    : <span className="font-mono text-xs font-bold text-muted-foreground">CODE HIDDEN</span>}
                  {g.joinCode && (
                    <button type="button" onClick={() => copy(g.joinCode!)} className={cn(small, copied === g.joinCode ? 'bg-primary text-primary-foreground' : 'bg-card')}>
                      {copied === g.joinCode ? <><Check className="size-4" strokeWidth={4} />Copied!</> : <><Copy className="size-4" strokeWidth={3} />Copy</>}
                    </button>
                  )}
                  {asking === g.memberId ? (
                    <Confirm label="Remove?" busy={remove.isPending} danger onNo={() => setAsking(null)}
                      onYes={() => remove.mutate(g.memberId, { onSuccess: () => { setAsking(null); toast(`${g.name} removed`) } })} />
                  ) : (
                    <button type="button" onClick={manage ? () => setAsking(g.memberId) : undefined} aria-disabled={!manage} aria-label={`Remove ${g.name}`}
                      title={manage ? undefined : 'Only who added the guest, captains and the leader'} className={cn(small, manage ? 'bg-card' : 'cl-locked bg-muted')}>
                      {!manage && <Lock className="size-3.5" strokeWidth={3} />}<UserX className="size-4" strokeWidth={3} /> Remove
                    </button>
                  )}
                </div>
                <p className="text-xs font-medium text-muted-foreground">When this person registers and enters the code, all their stats are merged into the new account.</p>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
