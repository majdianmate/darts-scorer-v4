import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Check, Copy, Crown, Ghost, Lock, Mail, Star, Undo2, User, UserPlus, UserX, Users, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import { FormAlert } from '#/features/auth/components/form-alert'
import { useAddGuest } from '../hooks/use-add-guest'
import { useInviteMembers } from '../hooks/use-invite-members'
import { useRemoveGuest } from '../hooks/use-remove-guest'
import { useRemoveMember } from '../hooks/use-remove-member'
import { useWithdrawClubInvite } from '../hooks/use-withdraw-club-invite'
import { memberName } from '../lib/club-view'
import { avatarTone, initials } from '../lib/colors'
import { canKick, canManageGuest, canWithdrawInvite, isRealMember } from '../lib/permissions'
import type { ClubMember, ClubRole, MyClub } from '../types/club.types'
import { Sheet } from './sheet'
import { UserPicker, type PickedUser } from './user-picker'

type Tab = 'members' | 'invited' | 'guests'
const date = (d: Date) => new Date(d).toISOString().slice(0, 10)

export function MemberManager({ open, onClose, club }: { open: boolean; onClose: () => void; club: MyClub }) {
  return (
    <Sheet open={open} onClose={onClose} label="Member manager" widthClass="max-w-xl">
      <header className="cl-hatch-bg sticky top-0 z-10 flex items-start justify-between gap-4 border-b-[3px] border-foreground bg-card px-5 py-4">
        <div className="min-w-0">
          <span className="cl-display inline-block bg-foreground px-2 py-1 font-mono text-[10px] text-background">{club.name}</span>
          <h2 className="cl-display mt-2 text-3xl md:text-4xl">Member manager</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="cl-brut-sm cl-press grid size-11 shrink-0 place-items-center bg-warning text-[#1F2937]">
          <X className="size-5" strokeWidth={4} />
        </button>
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
  return (
    <span className={cn('cl-display inline-flex shrink-0 -rotate-3 items-center gap-1 border-2 border-foreground px-1.5 py-0.5 text-[10px]', s.cls)}>
      <s.Icon className="size-3" strokeWidth={3} />{s.label}
    </span>
  )
}

/** Jegy-szerű sor: bal oldalt az adatok, szaggatott vonal után a műveletek. */
function Ticket({ left, right }: { left: React.ReactNode; right?: React.ReactNode }) {
  return (
    <li className="cl-brut-sm flex items-stretch bg-card">
      <div className="flex min-w-0 flex-1 items-center gap-3 p-3">{left}</div>
      {right && <div className="flex shrink-0 items-center gap-2 border-l-2 border-dashed border-foreground p-3">{right}</div>}
    </li>
  )
}

function Confirm({ label, onYes, onNo, busy }: { label: string; onYes: () => void; onNo: () => void; busy: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span className="cl-display text-xs">{label}</span>
      <button type="button" onClick={onNo} aria-label="No" className={cn(small, 'bg-card')}><X className="size-4" strokeWidth={3} /></button>
      <button type="button" onClick={onYes} disabled={busy} aria-label="Yes" className={cn(small, 'bg-destructive text-white')}><Check className="size-4" strokeWidth={4} /></button>
    </div>
  )
}

function Content({ club }: { club: MyClub }) {
  const [tab, setTab] = useState<Tab>('members')
  const [inviting, setInviting] = useState(false)
  const allowed = isRealMember(club.myRole)

  const people = club.members.filter((m) => m.status === 'ACCEPTED' && m.role !== 'GUEST')
  const pending = club.members.filter((m) => m.status === 'PENDING')
  const guests = club.members.filter((m) => m.role === 'GUEST')

  const tile = (id: Tab, label: string, n: number, Icon: typeof Users) => (
    <button type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
      className={cn('cl-brut-sm cl-press relative flex flex-col items-start gap-1 px-3 py-3 text-left', tab === id ? 'bg-foreground text-background' : 'bg-card')}>
      <Icon className="size-4" strokeWidth={2.5} />
      <span className="cl-display text-4xl">{n}</span>
      <span className="text-[11px] font-black uppercase">{label}</span>
    </button>
  )

  return (
    <div className="space-y-5 p-5">
      <button type="button" onClick={() => allowed && setInviting((v) => !v)} aria-disabled={!allowed} title={allowed ? undefined : 'Guests can’t invite people'}
        className={cn('cl-brut-sm flex w-full items-center justify-center gap-2 bg-warning py-3 font-black uppercase text-[#1F2937]', allowed ? 'cl-press' : 'cl-locked')}
        style={{ boxShadow: '4px 4px 0 var(--cl-ink)' }}>
        {allowed ? <UserPlus className="size-5" strokeWidth={3} /> : <Lock className="size-5" strokeWidth={3} />}
        {inviting ? 'Close invite list' : 'Invite players'}
      </button>
      {inviting && <InvitePanel club={club} onDone={() => setInviting(false)} />}

      <div role="tablist" className="grid grid-cols-3 gap-3">
        {tile('members', 'Members', people.length, Users)}
        {tile('invited', 'Invited', pending.length, Mail)}
        {tile('guests', 'Guests', guests.length, Ghost)}
      </div>

      {tab === 'members' && <MembersTab club={club} members={people} />}
      {tab === 'invited' && <InvitedTab club={club} pending={pending} />}
      {tab === 'guests' && <GuestsTab club={club} guests={guests} />}
    </div>
  )
}

function InvitePanel({ club, onDone }: { club: MyClub; onDone: () => void }) {
  const invite = useInviteMembers()
  const [picked, setPicked] = useState<Map<string, PickedUser>>(new Map())
  // aki már tag vagy meghívott, azt nem ajánljuk fel újra
  const taken = useMemo(() => new Set(club.members.map((m) => m.userId).filter((x): x is string => !!x)), [club.members])

  const send = () => {
    invite.mutate({ clubId: club.id, userIds: [...picked.keys()] }, {
      onSuccess: (r) => {
        if (r.sent) toast.success(`${r.sent} invite${r.sent === 1 ? '' : 's'} sent`)
        if (r.failed) toast.error(r.firstError ?? `${r.failed} invite${r.failed === 1 ? '' : 's'} failed`)
        setPicked(new Map())
        if (!r.failed) onDone()
      },
    })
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

const GROUPS: { role: ClubRole; label: string }[] = [
  { role: 'LEADER', label: 'Leader' },
  { role: 'CAPTAIN', label: 'Captains' },
  { role: 'MEMBER', label: 'Members' },
]

function MembersTab({ club, members }: { club: MyClub; members: ClubMember[] }) {
  const kick = useRemoveMember()
  const [asking, setAsking] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      {kick.error && <FormAlert message={kick.error.message} />}
      {GROUPS.map(({ role, label }) => {
        const list = members.filter((m) => m.role === role).sort((a, b) => a.joinedAt.getTime() - b.joinedAt.getTime())
        if (!list.length) return null
        return (
          <section key={role}>
            <h3 className="cl-display mb-3 text-base">{label} <span className="font-mono text-sm font-bold text-muted-foreground">({list.length})</span></h3>
            <ul className="space-y-3">
              {list.map((m) => {
                const name = memberName(m)
                const isMe = m.id === club.myMemberId
                const kickable = !isMe && canKick(club.myRole, m.role)
                return (
                  <Ticket key={m.id}
                    left={<>
                      <Avatar name={name} image={m.user?.image ?? null} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold">{name}{isMe && <span className="ml-1 font-mono text-[11px] font-bold text-muted-foreground">(you)</span>}</p>
                        <p className="truncate font-mono text-[11px] text-muted-foreground">{m.user?.username ? `@${m.user.username} · ` : ''}joined {date(m.joinedAt)}</p>
                      </div>
                      <Stamp role={m.role} />
                    </>}
                    right={asking === m.id ? (
                      <Confirm label="Kick?" busy={kick.isPending} onNo={() => setAsking(null)}
                        onYes={() => kick.mutate({ memberId: m.id, clubId: club.id }, { onSuccess: () => { setAsking(null); toast.success(`${name} was removed`) } })} />
                    ) : (
                      <button type="button" onClick={kickable ? () => setAsking(m.id) : undefined} aria-disabled={!kickable} aria-label={`Kick ${name}`}
                        title={kickable ? undefined : isMe ? 'You can’t kick yourself' : 'Captains and leaders only, and only below your rank'}
                        className={cn(small, kickable ? 'bg-card' : 'cl-locked bg-muted')}>
                        {!kickable && <Lock className="size-3.5" strokeWidth={3} />}<UserX className="size-4" strokeWidth={3} /> Kick
                      </button>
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

function InvitedTab({ club, pending }: { club: MyClub; pending: ClubMember[] }) {
  const withdraw = useWithdrawClubInvite()
  const myUserId = club.members.find((m) => m.id === club.myMemberId)?.userId ?? null

  if (pending.length === 0) {
    return <p className="cl-brut-sm bg-muted p-6 text-center font-black uppercase text-muted-foreground">No pending invites.</p>
  }
  return (
    <div className="space-y-3">
      {withdraw.error && <FormAlert message={withdraw.error.message} />}
      <ul className="space-y-3">
        {[...pending].sort((a, b) => b.joinedAt.getTime() - a.joinedAt.getTime()).map((p) => {
          const name = memberName(p)
          const by = p.invitedByUser?.displayName ?? p.invitedByUser?.name
          const can = canWithdrawInvite(club.myRole, !!myUserId && p.invitedById === myUserId)
          return (
            <Ticket key={p.id}
              left={<>
                <Avatar name={name} image={p.user?.image ?? null} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold">{name}</p>
                  <p className="truncate font-mono text-[11px] text-muted-foreground">@{p.user?.username} · invited by {by ?? 'someone'} · {date(p.joinedAt)}</p>
                </div>
                <span className="cl-display inline-flex shrink-0 -rotate-3 border-2 border-warning px-1.5 py-0.5 text-[10px] text-warning">Pending</span>
              </>}
              right={
                <button type="button" disabled={withdraw.isPending} onClick={can ? () => withdraw.mutate(p.id, { onSuccess: () => toast(`Invite to ${name} withdrawn`) }) : undefined}
                  aria-disabled={!can} title={can ? undefined : 'Only the sender, captains and the leader can withdraw'}
                  className={cn(small, can ? 'bg-card' : 'cl-locked bg-muted')}>
                  {can ? <Undo2 className="size-4" strokeWidth={3} /> : <Lock className="size-4" strokeWidth={3} />} Withdraw
                </button>} />
          )
        })}
      </ul>
    </div>
  )
}

function GuestsTab({ club, guests }: { club: MyClub; guests: ClubMember[] }) {
  const add = useAddGuest()
  const remove = useRemoveGuest()
  const [name, setName] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const [asking, setAsking] = useState<string | null>(null)
  const allowed = isRealMember(club.myRole)
  const myUserId = club.members.find((m) => m.id === club.myMemberId)?.userId ?? null
  const error = (add.error ?? remove.error)?.message

  const copy = async (code: string) => {
    try { await navigator.clipboard.writeText(code); setCopied(code); setTimeout(() => setCopied((c) => (c === code ? null : c)), 1600) }
    catch { toast.error('Could not copy, select the code manually.') }
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (!n || !allowed) return
    add.mutate({ clubId: club.id, name: n }, { onSuccess: () => { setName(''); toast.success(`${n} added as a guest`) } })
  }

  return (
    <div className="space-y-4">
      {error && <FormAlert message={error} />}
      <form onSubmit={submit} className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} disabled={!allowed} placeholder="Guest name" aria-label="Guest name"
          className="cl-brut-sm min-w-0 flex-1 bg-card px-4 py-2.5 font-bold focus:outline-none focus:ring-4 focus:ring-primary/40 disabled:opacity-50" />
        <button type="submit" disabled={!name.trim() || !allowed || add.isPending} className={cn(small, 'bg-primary px-4 text-primary-foreground')}>
          <UserPlus className="size-4" strokeWidth={3} /> Add
        </button>
      </form>

      {guests.length === 0 ? (
        <p className="cl-brut-sm bg-muted p-6 text-center font-black uppercase text-muted-foreground">No guests yet.</p>
      ) : (
        <ul className="space-y-4">
          {guests.map((g) => {
            const gname = memberName(g)
            const manage = canManageGuest(club.myRole, !!myUserId && g.invitedById === myUserId)
            return (
              <li key={g.id} className="space-y-3 border-[3px] border-dashed border-foreground bg-card p-3">
                <div className="flex items-center gap-3">
                  <Avatar name={gname} image={null} dashed />
                  <p className="min-w-0 flex-1 truncate text-sm font-extrabold">{gname}</p>
                  <Stamp role="GUEST" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="cl-display bg-foreground px-3 py-2 font-mono text-lg tracking-[0.2em] text-background">{g.joinCode}</span>
                  {g.joinCode && (
                    <button type="button" onClick={() => copy(g.joinCode!)} className={cn(small, copied === g.joinCode ? 'bg-primary text-primary-foreground' : 'bg-card')}>
                      {copied === g.joinCode ? <><Check className="size-4" strokeWidth={4} />Copied!</> : <><Copy className="size-4" strokeWidth={3} />Copy</>}
                    </button>
                  )}
                  {asking === g.id ? (
                    <Confirm label="Remove?" busy={remove.isPending} onNo={() => setAsking(null)}
                      onYes={() => remove.mutate(g.id, { onSuccess: () => { setAsking(null); toast(`${gname} removed`) } })} />
                  ) : (
                    <button type="button" onClick={manage ? () => setAsking(g.id) : undefined} aria-disabled={!manage} aria-label={`Remove ${gname}`}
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