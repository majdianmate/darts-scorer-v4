import type { ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'

interface FormAlertProps {
  message: string
  /** Pl. újraküldő gomb */
  children?: ReactNode
}

export function FormAlert({ message, children }: FormAlertProps) {
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 backdrop-blur p-3 text-sm text-destructive"
    >
      <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="space-y-2">
        <p>{message}</p>
        {children}
      </div>
    </div>
  )
}
