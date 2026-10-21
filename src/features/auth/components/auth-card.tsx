import type { ReactNode } from 'react'

interface AuthCardProps {
  title: string
  description?: ReactNode
  /** Az űrlap alatti sor (pl. "Már van fiókod? Belépés") */
  footer?: ReactNode
  children: ReactNode
}

/** Egy auth oldal tartalma: cím, leírás, törzs, lábléc. Nincs doboz, a háttéren ül. */
export function AuthCard({ title, description, footer, children }: AuthCardProps) {
  return (
    <section className="w-full max-w-sm">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </header>
      <div className="mt-8">{children}</div>
      {footer && <p className="mt-8 text-center text-sm text-muted-foreground">{footer}</p>}
    </section>
  )
}
