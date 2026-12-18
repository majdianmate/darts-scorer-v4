import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { CheckCircle2, ChevronLeft, Trash2 } from 'lucide-react'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { cn } from '#/lib/utils'
import { RoundsTable } from '../components/rounds-table'
import { SessionReport } from '../components/session-report'
import { labelCls } from '../components/stat-tile'
import { SummaryPanel } from '../components/summary-panel'
import { TrDialog } from '../components/tr-dialog'
import { useDeleteSession, useTrainingSession } from '../hooks/use-training'
import { modeLabel, roundsOf, targetsOf } from '../lib/training'
import '../training.css'

/** Egy edzés kiértékelése: Lovable-egyező fejléc + összegzés + kör-táblázat, alatta a részletes elemzés. `fresh`: épp most fejeződött be. */
export function TrainingDetailPage({
  sessionId,
  fresh,
}: {
  sessionId: string
  fresh: boolean
}) {
  const navigate = useNavigate()
  const { data, isPending, error } = useTrainingSession(sessionId)
  const del = useDeleteSession()
  const [ask, setAsk] = useState(false)
  if (isPending) return <PageSpinner />
  if (error) {
    return (
      <div className="tr-root mx-auto max-w-xl p-6 text-center">
        <p className="font-bold text-destructive">{error.message}</p>
        <Link
          to="/training"
          className={cn(
            labelCls,
            'brut-sm press mt-3 inline-block bg-card px-4 py-3',
          )}
        >
          Back to training
        </Link>
      </div>
    )
  }
  const targets = targetsOf(data.darts)
  const last = data.darts.reduce(
    (m, d) => Math.max(m, d.createdAt),
    data.startedAt,
  )
  const durationMs = Math.max(0, (data.endedAt ?? last) - data.startedAt)
  const rounds = roundsOf(data.darts).length
  const date = new Date(data.startedAt).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  return (
    <div className="tr-root">
      <main className="mx-auto max-w-4xl space-y-4 p-3 sm:p-6">
        <Link
          to="/training"
          className={cn(
            labelCls,
            'inline-flex items-center gap-0.5 hover:underline',
          )}
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Training
        </Link>
        {fresh ? (
          <div
            className="brut-sm flex items-start gap-3 bg-turquoise px-3 py-2 text-on-accent"
            role="status"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="text-sm font-bold">
              Session saved. These {data.darts.length} darts with positions are
              now part of your model. Here is your full report.
            </p>
          </div>
        ) : null}
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span
              className={cn(
                'stamp text-on-accent',
                data.mode === 'FREE' ? 'bg-turquoise' : 'bg-orange',
              )}
            >
              {modeLabel({ mode: data.mode, targets })}
            </span>
            <h1 className="display mt-2 text-4xl">Session</h1>
            <p className="font-mono text-xs font-bold uppercase">
              {date} · {rounds} rounds
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAsk(true)}
            className={cn(
              labelCls,
              'brut-sm press flex h-10 items-center gap-1.5 bg-card px-3',
            )}
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete session
          </button>
        </header>

        <SummaryPanel title="Summary" darts={data.darts} targets={targets} />
        <SessionReport
          darts={data.darts}
          targets={targets}
          durationMs={durationMs}
        />
        <RoundsTable darts={data.darts} />
      </main>

      {ask ? (
        <TrDialog
          title="Delete this session?"
          onClose={() => setAsk(false)}
          description={`All ${data.darts.length} darts are removed from your model too. This cannot be undone.`}
        >
          {del.error ? (
            <p className="text-sm font-bold text-destructive">
              {del.error.message}
            </p>
          ) : null}
          <div className="grid gap-2 sm:flex sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setAsk(false)}
              className={cn(labelCls, 'brut-sm press h-11 bg-card px-4')}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={del.isPending}
              onClick={() =>
                del.mutate(sessionId, {
                  onSuccess: () => void navigate({ to: '/training' }),
                })
              }
              className="display brut-sm press h-11 bg-orange px-4 text-on-accent disabled:opacity-50"
            >
              {del.isPending ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </TrDialog>
      ) : null}
    </div>
  )
}
