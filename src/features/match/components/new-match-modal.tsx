import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useCandidates } from '../hooks/use-candidates'
import { useCreateMatch } from '../hooks/use-create-match'
import { buildCreateInput, firstError, initialDraft, STEP_LABELS, STEPS, stepError, type Draft, type Step } from '../lib/new-match-draft'
import { refreshTeams } from '../lib/teams'
import { MatchModal, ModalClose } from './match-modal'
import { OverviewStep } from './steps/overview-step'
import { SettingsStep } from './steps/settings-step'
import { SourceStep } from './steps/source-step'
import { TeamsStep } from './steps/teams-step'

interface Props {
  /** Ha megvan, a klub-meccs már ki van választva és a modal a beállításokkal indul. */
  clubId?: string
  onClose: () => void
  onCreated: (matchId: string) => void
}

/**
 * Az új meccs létrehozó ablaka, 4 lépésben: forrás (barát / klub) → beállítások → csapatok → összefoglaló.
 * Tovább csak érvényes lépésből lehet; visszalépni és a már elért lépésekre ugrani bármikor szabad.
 */
export function NewMatchModal({ clubId, onClose, onCreated }: Props) {
  const [draft, setDraft] = useState<Draft>(() => initialDraft(clubId))
  const [step, setStep] = useState<Step>(clubId ? 'settings' : 'source')
  const [reached, setReached] = useState(clubId ? 2 : 1)
  const create = useCreateMatch()
  const { candidates, byKey, isLoading } = useCandidates(draft.kind, draft.clubId)

  // A játékosok saját színe / ELO-ja késve érkezik a szerverről: az automatikus csapatnevek és -színek ekkor frissülnek
  useEffect(() => {
    setDraft((d) => {
      const teams = refreshTeams(d.teams, byKey)
      return teams === d.teams ? d : { ...d, teams }
    })
  }, [byKey])

  const index = STEPS.indexOf(step)
  const error = stepError(draft, step)
  const last = index === STEPS.length - 1

  const go = (s: Step) => {
    create.reset()
    setStep(s)
  }

  const next = () => {
    if (error) return
    const to = STEPS[index + 1]
    if (!to) return
    setReached((r) => Math.max(r, index + 2))
    go(to)
  }

  const submit = () => {
    const problem = firstError(draft)
    if (problem) return go(problem.step)
    create.mutate(buildCreateInput(draft, byKey), { onSuccess: ({ id }) => onCreated(id) })
  }

  return (
    <MatchModal label="New match" onClose={onClose}>
      <header className="border-b-[3px] border-[var(--mt-ink)] bg-primary px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-3xl font-black uppercase tracking-tight text-primary-foreground">New match</h2>
          <ModalClose onClose={onClose} />
        </div>
        <ol className="mt-4 flex flex-wrap gap-2">
          {STEPS.map((s, i) => {
            const on = s === step
            const canGo = i < reached && i !== index && !create.isPending
            return (
              <li key={s}>
                <button
                  type="button"
                  disabled={!canGo}
                  aria-current={on ? 'step' : undefined}
                  onClick={() => go(s)}
                  className={cn(
                    'mt-box-sm flex items-center gap-2 px-3 py-1.5 text-xs font-black uppercase',
                    on ? 'bg-warning text-[#1F2937]' : i < index ? 'bg-card text-foreground' : 'bg-card/60 text-muted-foreground',
                    canGo && 'mt-press',
                  )}
                >
                  <span className="font-mono">{i < index ? <Check className="size-3.5" strokeWidth={4} /> : i + 1}</span>
                  {STEP_LABELS[s]}
                </button>
              </li>
            )
          })}
        </ol>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        {step === 'source' && <SourceStep draft={draft} onChange={setDraft} />}
        {step === 'settings' && <SettingsStep draft={draft} onChange={setDraft} />}
        {step === 'teams' && <TeamsStep draft={draft} onChange={setDraft} candidates={candidates} byKey={byKey} loading={isLoading} />}
        {step === 'overview' && <OverviewStep draft={draft} byKey={byKey} />}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-[var(--mt-ink)] bg-card px-5 py-4">
        <div className="min-w-0 flex-1">
          {create.error ? (
            <p role="alert" className="text-sm font-black text-destructive">{create.error.message}</p>
          ) : error ? (
            <p className="text-sm font-bold text-muted-foreground">{error}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={create.isPending}
            onClick={() => (index === 0 ? onClose() : go(STEPS[index - 1] ?? 'source'))}
            className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-4 py-2.5 text-sm font-black uppercase"
          >
            {index === 0 ? 'Cancel' : <><ArrowLeft className="size-4" strokeWidth={3} /> Back</>}
          </button>
          {last ? (
            <button type="button" onClick={submit} disabled={create.isPending} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-5 py-2.5 text-sm font-black uppercase text-[#1F2937]">
              {create.isPending ? 'Creating…' : 'Create match'}
            </button>
          ) : (
            <button type="button" onClick={next} disabled={Boolean(error)} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-primary px-5 py-2.5 text-sm font-black uppercase text-primary-foreground">
              Next <ArrowRight className="size-4" strokeWidth={3} />
            </button>
          )}
        </div>
      </footer>
    </MatchModal>
  )
}