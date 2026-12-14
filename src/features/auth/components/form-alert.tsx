import type { ReactNode } from 'react'

export function FormAlert({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <div role="alert" className="brut-sm space-y-2 rounded-xl border-destructive bg-destructive/10 p-3 text-sm font-semibold text-destructive shadow-[2px_2px_0_var(--destructive)]">
      <p>{message}</p>
      {children}
    </div>
  )
}
