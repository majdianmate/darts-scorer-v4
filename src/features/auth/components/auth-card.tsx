import type { ReactNode } from 'react'
import '#/styles/au.css'

interface AuthCardProps {
  eyebrow?: string
  title: string
  description?: ReactNode
  /** Kis, döntött matrica a kártya sarkában */
  tag?: string
  /** A kártya alatti sor (pl. "No account? Sign up") */
  footer?: ReactNode
  /** A cím a kártyán belülre kerül (pl. állapot-oldalak) */
  inside?: boolean
  /** Állapot-oldalaknál a kártya tetején álló grafika (ikon, boríték) */
  art?: ReactNode
  children: ReactNode
}

/** Egy belépő oldal tartalma: felirat, nagy cím, leírás, vastag keretes kártya, alsó sor. */
export function AuthCard({ eyebrow, title, description, tag, footer, inside = false, art, children }: AuthCardProps) {
  const head = (
    <>
      {eyebrow && <p className="au-label au-eyebrow au-slam">{eyebrow}</p>}
      <h1 className="au-display au-title au-slam" data-d="1">
        {title}
      </h1>
      {description && (
        <p className="au-mono au-desc au-slam" data-d="2">
          {description}
        </p>
      )}
    </>
  )
  return (
    <section>
      {!inside && head}
      <div className={`au-card au-slam ${inside ? 'au-center' : ''}`} data-d="3">
        {tag && <span className="au-display au-label au-card-tag">{tag}</span>}
        {inside && art}
        {inside && head}
        <div className={inside ? 'mt-5' : undefined}>{children}</div>
      </div>
      {footer && (
        <div className="au-below au-slam" data-d="3">
          {footer}
        </div>
      )}
    </section>
  )
}