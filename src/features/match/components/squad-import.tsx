import { SquadIcon } from '#/features/clubs/components/squad-icon'
import { useClubs } from '#/features/clubs/hooks/use-clubs'
import { readableOn } from '../lib/new-match-draft'
import type { Candidate } from '../lib/teams'
import { Dialog } from './dialog'
import { PlayerAvatar } from './player-avatar'

export interface ImportedSquad { name: string; color: string; icon: string | null }

interface Props {
  onClose: () => void
  clubId: string
  candidates: Candidate[]
  usedKeys: Set<string>
  /** Hány játékos fér még a csapatba. */
  remaining: number
  /** A squad szabad tagjai és a squad neve / színe / ikonja (ezeket a csapat átveszi). */
  onImport: (players: Candidate[], squad: ImportedSquad) => void
}

/** Squad importálása egy csapatba (csak klub-meccsnél). */
export function SquadImport({ onClose, clubId, candidates, usedKeys, remaining, onImport }: Props) {
  const clubs = useClubs()
  const isPending = clubs.isPending
  const squads = clubs.data?.find((c) => c.id === clubId)?.squads ?? []
  const byMember = new Map(candidates.flatMap((c) => (c.memberId ? [[c.memberId, c] as const] : [])))

  return (
    <Dialog title="Import squad" onClose={onClose}>
      <div className="max-h-[70vh] space-y-4 overflow-y-auto p-5">
        <p className="font-mono text-xs font-black uppercase tracking-wider text-muted-foreground">Adds the squad's players and takes over its name, colour and icon.</p>

        {isPending && <p className="py-8 text-center font-bold text-muted-foreground">Loading squads…</p>}
        {!isPending && squads.length === 0 && <p className="py-8 text-center font-bold text-muted-foreground">This club has no squads yet.</p>}

        {squads.map((s) => {
          const members = s.members.map((id) => byMember.get(id)).filter((c): c is Candidate => !!c)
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
              <span className="grid size-14 shrink-0 place-items-center border-2 border-[var(--mt-ink)]" style={{ background: s.color, color: readableOn(s.color) }}>
                <SquadIcon icon={s.icon} className="size-7" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xl font-black uppercase">{s.name}</span>
                <span className="mt-1 flex items-center gap-3">
                  <span className="flex">
                    {members.slice(0, 5).map((p) => <PlayerAvatar key={p.key} name={p.name} image={p.image} userId={p.userId} guest={p.isGuest} size={28} className="-ml-2 first:ml-0" />)}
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
    </Dialog>
  )
}
