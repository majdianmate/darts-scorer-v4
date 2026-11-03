import { cn } from '#/lib/utils'
import { getPasswordStrength } from '../utils/password-strength'

const COLORS = { 1: 'bg-red-500', 2: 'bg-amber-500', 3: 'bg-lime-500', 4: 'bg-emerald-500' } as const

export function PasswordStrength({ password }: { password: string }) {
  const { score, label } = getPasswordStrength(password)

  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 gap-1" aria-hidden>
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn('h-1 flex-1 rounded-full bg-foreground/10', segment <= score && COLORS[score])}
          />
        ))}
      </div>
      <span className="w-16 text-right text-xs text-muted-foreground" aria-live="polite">
        {label}
      </span>
    </div>
  )
}
