import { useCallback, useState, type ReactNode } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Crown, Plus, Pencil, Star, Target, User, Users } from 'lucide-react'
import { cn } from '#/lib/utils'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import '../clubs.css'
import { ClubSheet } from '../components/club-sheet'
import { MemberCard } from '../components/member-card'
import { MemberManager } from '../components/member-manager'
import { SquadIcon } from '../components/squad-icon'
import { SquadModal } from '../components/squad-modal'
import { ClubLeaderboard } from '../components/club-leaderboard'
import { ClubMatches } from '#/features/match/components/club-matches'
import { useClub } from '../hooks/use-club'
import { acceptedMembers, memberName } from '../lib/club-view'
import { avatarTone, initials, onColor } from '../lib/colors'
import { canEditClub } from '../lib/permissions'
import { NewMatchLauncher } from '#/features/match/components/new-match-launcher'

/** A klub oldala. A Match gomb az új meccs ablakát nyitja meg a klubbal előre kiválasztva. */
export function ClubPage({ clubId }: { clubId: string }) {
  const navigate = useNavigate()
  const { data: club, isPending, error } = useClub(clubId)
  const [sheet, setSheet] = useState<'edit' | 'members' | null>(null)
  const [squadOpen, setSquadOpen] = useState(false)
  const [squadId, setSquadId] = useState<string | null>(null)
  const [matchOpen, setMatchOpen] = useState(false)
  const closeMatch = useCallback(() => setMatchOpen(false), [])
  const closeSheet = useCallback(() => setSheet(null), [])
  const closeSquad = useCallback(() => setSquadOpen(false), [])
  const back = () => navigate({ to: '/clubs' })
  const openSquad = (id: string | null) => { setSquadId(id); setSquadOpen(true) }

  if (isPending) return <PageSpinner />
  if (error || !club) {
    return (
      <div className="clubs mx-auto max-w-xl">
        <div className="cl-brut bg-card p-10 text-center">
          <p className="cl-display text-5xl">Club not found</p>
          <p className="mt-4 font-semibold text-muted-foreground">{error?.message ?? 'It may have been deleted, or you are not a member.'}</p>
          <button type="button" onClick={back} className="cl-brut cl-press mt-8 inline-flex items-center gap-2 bg-primary px-6 py-3 text-lg font-black uppercase text-primary-foreground">
            <ArrowLeft className="size-5" strokeWidth={4} /> All clubs
          </button>
        </div>
      </div>
    )
  }

  const editable = canEditClub(club.myRole)
  const ink = onColor(club.color)
  const members = acceptedMembers(club)
  const byId = new Map(members.map((m) => [m.id, m]))

  return (
    <div className="clubs w-full min-w-0 max-w-full space-y-10 overflow-x-clip">
      <header className="cl-brut-lg relative overflow-hidden" style={{ background: club.color }}>
        {club.banner
          ? <img src={club.banner} alt="" className="absolute inset-0 size-full object-cover" />
          : <div className="cl-stripes absolute inset-0" />}
        <div className="absolute inset-0 bg-black/45" />
        <div className="cl-dots absolute inset-0" />
        <div className="relative flex min-h-[24rem] flex-col justify-between gap-6 p-4 md:p-8">
          <button type="button" onClick={back} className="cl-brut-sm cl-press inline-flex w-fit items-center gap-1 bg-card px-3 py-2 text-sm font-black uppercase text-[#1F2937]">
            <ArrowLeft className="size-4" strokeWidth={3} /> Clubs
          </button>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex min-w-0 items-end">
              <span className="cl-display -mr-1 mb-1 inline-flex shrink-0 -rotate-6 items-center gap-1 border-[3px] border-foreground bg-warning px-2 py-1 text-xs text-[#1F2937]">
                {club.myRole === 'LEADER' ? <Crown className="size-4" strokeWidth={3} /> : club.myRole === 'CAPTAIN' ? <Star className="size-4" strokeWidth={3} /> : <User className="size-4" strokeWidth={3} />}
                {club.myRole}
              </span>
              <h1 className="cl-display cl-brut-name min-w-0 max-w-3xl break-words px-4 py-3 text-5xl md:text-7xl" style={{ background: club.color, color: ink }}>{club.name}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <HeroBtn onClick={() => setSheet('edit')} locked={!editable} hint="Captains and leaders only" icon={<Pencil className="size-4" strokeWidth={3} />}>Edit club</HeroBtn>
              <HeroBtn onClick={() => setSheet('members')} icon={<Users className="size-4" strokeWidth={3} />}>Manage members</HeroBtn>
              <button type="button" onClick={() => {matchOpen && <NewMatchLauncher clubId={club.id} onClose={closeMatch} />}} className="cl-brut cl-press cl-match-halo inline-flex h-16 items-center gap-2 bg-warning px-6 text-xl font-black uppercase text-[#1F2937]">
                <Target className="size-6" strokeWidth={3} /> Match
              </button>
            </div>
          </div>
        </div>  
      </header>

      <div className="mx-auto w-full max-w-5xl space-y-12">
        <section>
          <h2 className="cl-display mb-6 text-3xl">Squads <span className="font-mono text-base font-bold text-muted-foreground">({club._squadCount})</span></h2>
          <ul className="flex flex-wrap items-start gap-4">
            {club.squads.map((s, i) => {
              const people = s.members.map((id) => byId.get(id)).filter((m): m is NonNullable<typeof m> => !!m)
              return (
                <li key={s.id} className="cl-rise" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                  <button type="button" onClick={() => openSquad(s.id)} aria-label={`Open squad ${s.name}`}
                    className="cl-jersey cl-press flex w-36 flex-col items-center gap-2 px-3 pb-3 pt-7 text-center" style={{ background: s.color, color: onColor(s.color) }}>
                    <SquadIcon icon={s.icon} className="size-7" />
                    <span className="cl-display text-sm leading-tight">{s.name}</span>
                    <span className="flex">
                      {people.slice(0, 4).map((m) => {
                        const name = memberName(m)
                        return (
                          <span key={m.id} title={name} style={{ background: avatarTone(name) }}
                            className={cn('-ml-1 grid size-6 place-items-center rounded-full border-2 border-foreground text-[8px] font-black text-[#1F2937] first:ml-0', m.role === 'GUEST' && 'border-dashed')}>{initials(name)}</span>
                        )
                      })}
                    </span>
                  </button>
                </li>
              )
            })}
            <li>
              <button type="button" onClick={() => openSquad(null)}
                className="cl-hatch cl-brut-sm cl-press flex size-36 flex-col items-center justify-center gap-2 bg-card" style={{ boxShadow: '6px 6px 0 #0D9488' }}>
                <Plus className="size-8" strokeWidth={3} />
                <span className="cl-display text-xs">New squad</span>
              </button>
            </li>
          </ul>
        </section>

        <ClubLeaderboard clubId={club.id} myMemberId={club.myMemberId} />

        <ClubMatches clubId={club.id} />

        <section>
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="cl-display text-3xl">Members <span className="font-mono text-base font-bold text-muted-foreground">({club._memberCount})</span></h2>
            <button type="button" onClick={() => setSheet('members')} className="cl-brut-sm cl-press bg-[#0D9488] px-4 py-2 text-sm font-black uppercase text-white" style={{ boxShadow: '4px 4px 0 var(--cl-ink)' }}>Manage</button>
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-5 lg:grid-cols-4">
            {members.map((m) => <MemberCard key={m.id} member={m} isMe={m.id === club.myMemberId} />)}
          </ul>
        </section>
      </div>

      <ClubSheet open={sheet === 'edit'} club={club} onClose={closeSheet} />
      <MemberManager open={sheet === 'members'} club={club} onClose={closeSheet} />
      <SquadModal open={squadOpen} onClose={closeSquad} club={club} squadId={squadId} />
    </div>
  )
}

function HeroBtn({ children, icon, onClick, locked, hint }: { children: ReactNode; icon: ReactNode; onClick: () => void; locked?: boolean; hint?: string }) {
  return (
    <button type="button" onClick={locked ? undefined : onClick} aria-disabled={locked} title={locked ? hint : undefined}
      className={cn('cl-brut-sm inline-flex h-12 items-center gap-2 bg-card px-4 text-sm font-black uppercase text-[#1F2937]', locked ? 'cl-locked' : 'cl-press')} style={{ boxShadow: '6px 6px 0 #0D9488' }}>
      {icon}{children}
    </button>
  )
}