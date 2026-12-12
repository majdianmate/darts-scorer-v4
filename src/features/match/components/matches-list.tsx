import { Plus } from 'lucide-react'
import { FormAlert } from '#/features/auth/components/form-alert'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import type { MatchListItem } from '../lib/match-list'
import { MatchCard } from './match-card'

interface Props {
  matches: MatchListItem[] | undefined
  pending: boolean
  error: Error | null
  onRetry: () => void
  showClub?: boolean
  emptyText: string
  onNew?: () => void
}

/** Közös meccs-lista: betöltés / hiba / üres állapot / kártyák. */
export function MatchesList({ matches, pending, error, onRetry, showClub = true, emptyText, onNew }: Props) {
  if (pending) return <PageSpinner />
  if (error) {
    return (
      <FormAlert message={error.message}>
        <button type="button" onClick={onRetry} className="underline">Try again</button>
      </FormAlert>
    )
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="mt-box mx-auto max-w-xl bg-card p-10 text-center">
        <p className="text-4xl font-black uppercase tracking-tight">No matches</p>
        <p className="mt-3 font-semibold text-muted-foreground">{emptyText}</p>
        {onNew && (
          <button type="button" onClick={onNew} className="mt-box mt-press mt-6 inline-flex items-center gap-2 bg-warning px-6 py-3 text-lg font-black uppercase text-[#1F2937]">
            <Plus className="size-5" strokeWidth={4} /> New match
          </button>
        )}
      </div>
    )
  }

  return (
    <ul className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
      {matches.map((m) => (
        <li key={m.id} className="min-w-0">
          <MatchCard match={m} showClub={showClub} />
        </li>
      ))}
    </ul>
  )
}