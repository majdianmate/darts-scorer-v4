import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '#/lib/utils'
import { TEAM_COLORS } from '#/features/match/lib/teams'
import { getMyColor, updateColor } from '../../services/profile.service'

const KEY = ['my-color'] as const

/** A saját szín: ez lesz a csapatod színe, ha egyedül játszol egy csapatban (ha más csapat még nem használja). */
export function ColorSection() {
  const qc = useQueryClient()
  const { data: color, isPending } = useQuery({ queryKey: KEY, queryFn: getMyColor })
  const save = useMutation({
    mutationFn: updateColor,
    onSuccess: (c) => {
      qc.setQueryData(KEY, c)
      // A meccs-oldalak és a csapatválasztó a friss színt töltsék be
      void qc.invalidateQueries({ queryKey: ['match'] })
    },
    onError: (e: Error) => toast.error(e.message),
  })
  const current = save.isPending ? (save.variables ?? null) : (color ?? null)
  const pick = (c: string | null) => save.mutate(c)

  return (
    <div className="space-y-5">
      <div
        className="flex h-16 items-center justify-between border-[3px] border-[var(--st-ink)] px-4 font-black uppercase"
        style={{ background: current ?? 'transparent', color: current ? '#1F2937' : undefined }}
      >
        <span>{current ? 'Your colour' : 'No colour picked'}</span>
        {current && <span className="font-mono text-sm">{current.toUpperCase()}</span>}
      </div>

      <div role="radiogroup" aria-label="Your colour" className="flex flex-wrap gap-3">
        {TEAM_COLORS.map((c) => {
          const on = current?.toLowerCase() === c.toLowerCase()
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={c}
              disabled={isPending}
              onClick={() => pick(c)}
              className={cn('grid size-11 place-items-center border-[3px] border-[var(--st-ink)] transition-transform hover:-translate-y-0.5', on && 'ring-4 ring-foreground/40')}
              style={{ background: c }}
            >
              {on && <Check className="size-5 text-[#1F2937]" strokeWidth={4} />}
            </button>
          )
        })}

        <label className="relative grid size-11 cursor-pointer place-items-center border-[3px] border-dashed border-[var(--st-ink)] text-xs font-black uppercase" title="Custom colour">
          +
          <input
            type="color"
            value={current ?? '#F59E0B'}
            onChange={(e) => pick(e.target.value)}
            aria-label="Custom colour"
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>

        {current && (
          <button type="button" onClick={() => pick(null)} className="inline-flex h-11 items-center gap-2 border-[3px] border-[var(--st-ink)] px-3 text-sm font-black uppercase">
            <X className="size-4" strokeWidth={3} /> Clear
          </button>
        )}
      </div>

      <p className="text-sm font-semibold text-muted-foreground">If you play alone in a team, the team gets your colour (unless another team already uses it).</p>
    </div>
  )
}