import type { ReactNode } from 'react'

interface AuthCardProps {
  title: string
  description?: ReactNode
  /** Az űrlap alatti sor (pl. "Már van fiókod? Belépés") */
  footer?: ReactNode
  children: ReactNode
}

/** Egy auth oldal tartalma: nagy cím, leírás, törzs, lábléc. Nincs doboz. */
export function AuthCard({ title, description, footer, children }: AuthCardProps) {
  return (
    <section className="w-full">
      <h1 className="text-5xl font-black tracking-tighter">{title}</h1>
      {description && <p className="mt-3 text-base text-muted-foreground">{description}</p>}
      <div className="mt-8">{children}</div>
      {footer && <p className="mt-8 text-sm text-muted-foreground">{footer}</p>}
    </section>
  )
}
