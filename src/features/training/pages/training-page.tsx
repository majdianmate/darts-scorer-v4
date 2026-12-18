import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronRight, Crosshair, Info, Target } from 'lucide-react'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { aimLabel } from '#/features/match/lib/board'
import { cn } from '#/lib/utils'
import { labelCls } from '../components/stat-tile'
import { TrDialog } from '../components/tr-dialog'
import { useTrainingHome } from '../hooks/use-training'
import { fmtMm, fmtPct, MODEL_SIGMA_MIN, modeLabel } from '../lib/training'
import '../training.css'

const when = (ms: number) =>
  new Date(ms).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })

/** Edzés főoldal (Lovable-egyező): a két mód, a saját modell és a korábbi edzések. */
export function TrainingPage() {
  const { data, isPending, error, refetch } = useTrainingHome()
  const [info, setInfo] = useState<'how' | 'sigma' | null>(null)
  if (isPending) return <PageSpinner />
  if (error) {
    return (
      <div className="tr-root mx-auto max-w-xl p-6 text-center">
        <p className="font-bold text-destructive">{error.message}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className={cn(labelCls, 'brut-sm press mt-3 h-11 bg-card px-4')}
        >
          Retry
        </button>
      </div>
    )
  }
  const { model, sessions, active } = data
  const have = model.trainingDarts + model.matchDarts
  return (
    <div className="tr-root">
      <main className="mx-auto max-w-5xl space-y-6 p-3 sm:p-6">
        <header>
          <p className={cn(labelCls, 'text-muted-foreground')}>
            Practice · no match needed
          </p>
          <h1 className="display text-5xl sm:text-7xl">Training</h1>
          <p className="mt-2 text-base font-medium">
            Throw, record, and teach your own model.
          </p>
        </header>

        {active ? (
          <Link
            to={active.mode === 'FREE' ? '/training/free' : '/training/target'}
            className="brut-sm press flex items-center justify-between gap-3 bg-orange px-3 py-2 text-on-accent"
          >
            <span className="display text-lg">
              Unfinished{' '}
              {active.mode === 'FREE' ? 'free throwing' : 'target practice'}{' '}
              session
            </span>
            <span className={cn(labelCls, 'flex items-center gap-0.5')}>
              Resume <ChevronRight className="h-4 w-4" />
            </span>
          </Link>
        ) : null}

        <section
          className="grid gap-4 md:grid-cols-2"
          aria-label="Training modes"
        >
          <Link
            to="/training/free"
            className="brut press group flex min-h-40 flex-col justify-between gap-4 bg-card p-4"
          >
            <span className="brut-flat flex h-12 w-12 items-center justify-center bg-turquoise text-on-accent">
              <Crosshair className="h-6 w-6" />
            </span>
            <span>
              <span className="display block text-3xl">Free throwing</span>
              <span className="mt-1 block text-sm font-medium text-muted-foreground">
                Tap what you aimed at, then where it landed.
              </span>
            </span>
          </Link>
          <Link
            to="/training/target"
            className="brut press group flex min-h-40 flex-col justify-between gap-4 bg-card p-4"
          >
            <span className="brut-flat flex h-12 w-12 items-center justify-center bg-orange text-on-accent">
              <Target className="h-6 w-6" />
            </span>
            <span>
              <span className="display block text-3xl">Target practice</span>
              <span className="mt-1 block text-sm font-medium text-muted-foreground">
                Pick one target and throw only at it.
              </span>
            </span>
          </Link>
        </section>

        <section className="space-y-2" aria-labelledby="model-h">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="model-h" className="display text-2xl">
              Your model
            </h2>
            <button
              type="button"
              onClick={() => setInfo('how')}
              className={cn(labelCls, 'underline underline-offset-2')}
            >
              How is this used?
            </button>
          </div>
          <div className="brut-sm grid gap-2 bg-secondary p-2.5 sm:grid-cols-3">
            <div className="brut-flat min-w-0 bg-card px-2.5 py-2">
              <p className={cn(labelCls, 'text-muted-foreground')}>
                Training darts
              </p>
              <p className="num truncate text-xl leading-tight">
                {model.trainingDarts}
              </p>
            </div>
            <div className="brut-flat min-w-0 bg-card px-2.5 py-2">
              <p className={cn(labelCls, 'text-muted-foreground')}>
                Match darts with positions
              </p>
              <p className="num truncate text-xl leading-tight">
                {model.matchDarts}
              </p>
            </div>
            <div className="brut-flat min-w-0 bg-card px-2.5 py-2">
              <p className={cn(labelCls, 'text-muted-foreground')}>
                Accuracy σ
              </p>
              <p className="flex items-center gap-1.5">
                <span
                  className="num text-xl leading-tight"
                  data-testid="model-sigma"
                >
                  {model.sigmaMm !== null ? fmtMm(model.sigmaMm) : '—'}
                </span>
                <button
                  type="button"
                  aria-label="What is accuracy σ?"
                  onClick={() => setInfo('sigma')}
                  className="rounded-full"
                >
                  <Info className="h-4 w-4" />
                </button>
              </p>
              {model.sigmaMm === null ? (
                <p className="font-mono text-[0.6rem] font-bold text-muted-foreground">
                  {Math.max(0, MODEL_SIGMA_MIN - have)} more darts needed
                </p>
              ) : null}
            </div>
          </div>
        </section>

        <section className="space-y-2" aria-labelledby="recent-h">
          <h2 id="recent-h" className="display text-2xl">
            Recent sessions
          </h2>
          {sessions.length === 0 ? (
            <p className="brut-sm bg-card px-3 py-6 text-center text-sm font-medium text-muted-foreground">
              No sessions yet. Start one above: every round you submit is saved.
            </p>
          ) : (
            <ul className="space-y-2">
              {sessions.map((s) => (
                <li key={s.id}>
                  <Link
                    to="/training/sessions/$sessionId"
                    params={{ sessionId: s.id }}
                    search={{}}
                    className="brut-sm press grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 bg-card px-3 py-2 sm:grid-cols-[9rem_minmax(0,1fr)_auto_auto_auto_auto]"
                  >
                    <span className="font-mono text-xs font-bold">
                      {when(s.startedAt)}
                    </span>
                    <span className="row-start-2 sm:row-start-auto">
                      <span
                        className={cn(
                          'stamp text-[0.6rem] text-on-accent',
                          s.mode === 'FREE' ? 'bg-turquoise' : 'bg-orange',
                        )}
                      >
                        {modeLabel(s)}
                      </span>
                    </span>
                    <span className="hidden font-mono text-xs font-bold sm:block">
                      {s.rounds} × 3 darts
                    </span>
                    <span className="num text-right text-base sm:w-16">
                      {s.hitRate !== null ? `${fmtPct(s.hitRate)} hit` : '—'}
                    </span>
                    <span className="num row-start-2 text-right text-sm sm:row-start-auto sm:w-20">
                      {fmtMm(s.avgDistMm)}
                    </span>
                    <ChevronRight className="hidden h-4 w-4 sm:block" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {info === 'how' ? (
        <TrDialog
          title="How is this used?"
          onClose={() => setInfo(null)}
          description="Every dart where you mark the aim and where it landed tells the model how far you really miss."
        >
          <div className="space-y-2 text-sm">
            <p>
              Training darts and match darts with positions are pooled. After{' '}
              {MODEL_SIGMA_MIN} such darts your own accuracy σ is available to
              match simulations and bets, instead of the rating-based guess.
            </p>
            <p className="text-muted-foreground">
              Targets you have practised:{' '}
              {sessions.flatMap((s) => s.targets).length > 0
                ? [...new Set(sessions.flatMap((s) => s.targets.map(aimLabel)))]
                    .slice(0, 8)
                    .join(', ')
                : 'none yet'}
              .
            </p>
          </div>
        </TrDialog>
      ) : null}
      {info === 'sigma' ? (
        <TrDialog
          title="Accuracy σ"
          onClose={() => setInfo(null)}
          description="The typical size of your miss, in millimetres on the board."
        >
          <p className="text-sm">
            About two thirds of your darts land within σ of your average landing
            point, horizontally and vertically. Smaller is better. It is shown
            from {MODEL_SIGMA_MIN} darts.
          </p>
        </TrDialog>
      ) : null}
    </div>
  )
}
