// features/auth/components/or-divider.tsx
import { Separator } from '#/components/ui/separator'

export function OrDivider() {
  return (
    <div className="relative py-1">
      <Separator />
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs uppercase text-muted-foreground">
        or
      </span>
    </div>
  )
}