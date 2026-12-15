import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '#/lib/utils'

/** A Yes / No csempe: átlós csíkozott háttér, kis felirat, nagy szorzó. A kijelölt oldal színt kap. */
export function HatchTile({ label, children, on, tone = 'primary', className, ...rest }: { label: string; children: ReactNode; on?: boolean; tone?: 'primary' | 'warning' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      style={on ? undefined : { backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 7px, rgba(255,255,255,0.05) 7px 14px)' }}
      className={cn(
        'mt-box-sm mt-press flex flex-col items-center justify-center px-3 py-2 disabled:opacity-60',
        on ? (tone === 'primary' ? 'bg-primary text-primary-foreground' : 'bg-warning text-[#1F2937]') : 'bg-card text-foreground',
        className,
      )}
    >
      <span className={cn('font-mono text-[11px] font-black uppercase tracking-wide', on ? 'opacity-80' : 'text-muted-foreground')}>{label}</span>
      <span className="font-mono text-2xl font-black tabular-nums leading-none">{children}</span>
    </button>
  )
}
