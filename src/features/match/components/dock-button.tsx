import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

interface Props {
  label: string
  active?: boolean
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

export function DockButton({ label, active, disabled, onClick, children }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'mt-box-sm mt-press grid size-11 place-items-center',
        active ? 'bg-warning text-[#1F2937]' : 'bg-card text-foreground',
        disabled && 'cursor-not-allowed opacity-40',
      )}
    >
      {children}
    </button>
  )
}