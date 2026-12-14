import type { ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { Label } from '#/components/ui/label'

interface FormFieldProps {
  name: string
  label: string
  error?: string
  /** Segítő szöveg a mező alatt (hiba esetén a hiba jelenik meg helyette) */
  hint?: ReactNode
  /** A címke melletti jobb oldali elem (pl. "Elfelejtett jelszó?") */
  labelAction?: ReactNode
  children: ReactNode
}

export function FormField({ name, label, error, hint, labelAction, children }: FormFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={name}>{label}</Label>
        {labelAction}
      </div>
      {children}
      {error ? (
        <p id={`${name}-error`} role="alert" className="flex items-center gap-1.5 text-sm text-destructive">
          <AlertCircle aria-hidden className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${name}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
