import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

/** Kicsi nyíl-ikon (a "Throw request" / "Add friend" gombokhoz). */
export function DartArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn('size-10', className)} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 56 30 34" />
      <path d="M30 34 52 12l-2 14-8 8z" fill="var(--orange)" />
      <path d="M8 56l4-14M8 56l14-4" />
    </svg>
  )
}

/** Narancs csillagrobbanás-matrica, benne tetszőleges tartalom. */
export function Starburst({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn('display grid place-items-center bg-warning text-center text-primary-foreground', className)}
      style={{ clipPath: 'polygon(50% 0, 61% 18%, 82% 10%, 82% 32%, 100% 40%, 86% 56%, 98% 76%, 76% 78%, 70% 100%, 50% 86%, 30% 100%, 24% 78%, 2% 76%, 14% 56%, 0 40%, 18% 32%, 18% 10%, 39% 18%)' }}
    >
      {children}
    </span>
  )
}

/** Bélyeg-szerű, döntött címke. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('display r-brut inline-block px-3 py-1 text-sm md:text-base', className)}>{children}</span>
}
