import { cn } from '#/lib/utils'

interface StepIndicatorProps {
  current: number
  steps: readonly string[]
}

/** Valódi sorrend (2 lépéses regisztráció), ezért itt indokolt a számozás. */
export function StepIndicator({ current, steps }: StepIndicatorProps) {
  return (
    <div className="space-y-2" aria-label={`Step ${current} of ${steps.length}`}>
      <div className="flex gap-2" aria-hidden>
        {steps.map((step, index) => (
          <span
            key={step}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors',
              index < current ? 'bg-board-green dark:bg-board-brass' : 'bg-muted',
            )}
          />
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        Step {current} of {steps.length}: <span className="text-foreground">{steps[current - 1]}</span>
      </p>
    </div>
  )
}
