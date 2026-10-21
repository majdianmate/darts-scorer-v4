// features/auth/components/form-alert.tsx
import type { ReactNode } from 'react'
import { Alert, AlertDescription } from '#/components/ui/alert'

export function FormAlert({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <Alert variant="destructive">
      <AlertDescription className="space-y-2">
        <p>{message}</p>
        {children}
      </AlertDescription>
    </Alert>
  )
}