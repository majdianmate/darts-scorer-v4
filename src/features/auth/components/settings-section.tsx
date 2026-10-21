import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

interface SettingsSectionProps {
  title: string
  description?: string
  tone?: 'default' | 'danger'
  children: ReactNode
}

/** Beállítások-szakasz: bal oldalt a leírás, jobb oldalt a tartalom. */
export function SettingsSection({ title, description, tone = 'default', children }: SettingsSectionProps) {
  const danger = tone === 'danger'
  return (
    <section className="grid gap-4 py-8 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-12">
      <div>
        <h2 className={cn('font-display text-lg font-semibold', danger && 'text-destructive')}>{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className={cn('max-w-lg rounded-xl border bg-card p-6', danger && 'border-destructive/40')}>
        {children}
      </div>
    </section>
  )
}
