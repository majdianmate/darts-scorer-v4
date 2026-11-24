import { X } from 'lucide-react'
import { onColor } from '#/features/clubs/lib/colors'
import { Modal } from '#/features/clubs/components/sheet'
import type { Club } from '#/features/clubs/types/club.types'
import type { Candidate } from '../lib/new-match-state'
import { PlayerAvatar } from './player-avatar'
import '../matches.css'
import { useClubSquads } from '#/features/clubs/hooks/use-club-squads'
import { SquadGlyph } from '#/features/clubs/components/squad-glyph'

export interface ImportedSquad { name: string; color: string; icon: string | null }

interface Props {
  open: boolean
  onClose: () => void
  club: Club | null
  candidates: Candidate[]
  usedKeys: Set<string>
  /** Hány játékos fér még a csapatba. */
  remaining: number
  /** A squad szabad tagjai és a squad neve / színe / ikonja (ezeket a csapat átveszi). */
  onImport: (players: Candidate[], squad: ImportedSquad) => void
}

export function SquadImport({ open, onClose, club, candidates, usedKeys, remaining, onImport }: Props) {
  return (
    <Modal open={open} onClose={onClose} label="Import squad">
      {open && club && <Content club={club} candidates={candidates} usedKeys={usedKeys} remaining={remaining} onImport={onImport} onClose={onClose} />}
    </Modal>
  )
}

function Content({ club, candidates, usedKeys, remaining, onImport, onClose }: Omit<Props, 'open' | 'club'> & { club: Club }) {
  const { data: squads = [], isPending } = useClubSquads(club.id)
  const byMember = new Map(candidates.flatMap((c) => (c.memberId ? [[c.memberId, c] as const] : [])))

  return (
    <div className="max-h-[85vh] overflow-y-auto bg-card text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b-[3px] border-[var(--mt-ink)] bg-primary px-5 py-4">
        <h2 className="text-3xl font-black uppercase tracking-tight text-primary-foreground">Import squad</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="mt-box-sm mt-press grid size-11 place-items-center bg-card text-foreground"><X className="size-5" strokeWidth={3} /></button>
      </header>

      <div className="space-y-4 p-5">
        <p className="font-mono text-xs font-black uppercase tracking-wider text-muted-foreground">Adds the squad's players and takes over its name, colour and icon.</p>

        {isPending && <p className="py-8 text-center font-bold text-muted-foreground">Loading squads…</p>}
        {!isPending && squads.length === 0 && <p className="py-8 text-center font-bold text-muted-foreground">This club has no squads yet.</p>}

        {squads.map((s) => {
          const members = s.memberIds.map((id) => byMember.get(id)).filter((c): c is Candidate => !!c)
          const free = members.filter((c) => !usedKeys.has(c.key)).slice(0, Math.max(0, remaining))
          const disabled = free.length === 0
          return (
            <button
              key={s.id}
              type="button"
              disabled={disabled}
              onClick={() => { onImport(free, { name: s.name, color: s.color, icon: s.icon }); onClose() }}
              className="mt-box-sm mt-press flex w-full items-center gap-4 bg-card p-3 text-left text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="grid size-14 shrink-0 place-items-center border-2 border-[var(--mt-ink)]" style={{ background: s.color, color: onColor(s.color) }}>
              <SquadGlyph icon={s.icon} className="size-7" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xl font-black uppercase">{s.name}</span>
                <span className="mt-1 flex items-center gap-3">
                  <span className="flex">
                    {members.slice(0, 5).map((p) => <PlayerAvatar key={p.key} name={p.name} image={p.image} guest={p.isGuest} size={28} className="-ml-2 first:ml-0" />)}
                  </span>
                  <span className="font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                    {disabled ? (remaining <= 0 ? 'Team is full' : 'Already added') : `Add ${free.length} of ${members.length}`}
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}