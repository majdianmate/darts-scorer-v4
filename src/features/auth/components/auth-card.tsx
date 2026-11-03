import type { ReactNode } from 'react'

interface AuthCardProps {
  title: string
  description?: ReactNode
  /** Az űrlap alatti sor (pl. "Már van fiókod? Belépés") */
  footer?: ReactNode
  children: ReactNode
}

/** Egy auth oldal tartalma: üvegkártya címmel, leírással, törzzsel, lábléccel. */
export function AuthCard({ title, description, footer, children }: AuthCardProps) {
  return (
    <section className="glass w-full max-w-md rounded-[2rem] p-7 sm:p-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </header>
      <div className="mt-8">{children}</div>
      {footer && <p className="mt-8 text-center text-sm text-muted-foreground">{footer}</p>}
    </section>
  )
}
