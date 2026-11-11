import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { cn } from '#/lib/utils'

export interface NavBadge {
  /** Szám a jelvényen (0 vagy hiányzó = nem látszik). */
  count?: number
  /** Pulzáló pont szám helyett. */
  dot?: boolean
  /** Pl. "NEW" matrica. */
  sticker?: string
}

interface NavItemProps {
  to: string
  label: string
  icon: ReactNode
  active: boolean
  collapsed: boolean
  badge?: NavBadge
  /** A fő menü nagy, kitöltött jelölőt kap; a másodlagos (MORE) csendesebb. */
  quiet?: boolean
  index: number
  onNavigate?: () => void
}

function Badge({ badge, collapsed }: { badge: NavBadge; collapsed: boolean }) {
  const pos = collapsed ? 'absolute -right-1.5 -top-1.5 z-20' : 'z-20'
  if (badge.dot) {
    return (
      <span className={cn('inline-flex', pos)} aria-hidden>
        <span className="relative inline-flex size-2.5">
          <span className="sb-ping absolute inset-0 rounded-full bg-warning" />
          <span className="relative inline-flex size-2.5 rounded-full border-2 border-[var(--sb-ink)] bg-warning" />
        </span>
      </span>
    )
  }
  if (badge.sticker) {
    return (
      <span className={cn('sb-pop sb-label -rotate-6 border-2 border-[var(--sb-ink)] bg-warning px-1 py-px text-[9px] tracking-widest text-primary-foreground', pos)}>
        {badge.sticker}
      </span>
    )
  }
  if (!badge.count) return null
  return (
    <span key={badge.count} className={cn('sb-pop sb-mono grid h-5 min-w-5 place-items-center rounded-[2px] border-2 border-[var(--sb-ink)] bg-warning px-1 text-[11px] font-black text-primary-foreground', pos)}>
      {badge.count > 99 ? '99+' : badge.count}
    </span>
  )
}

export function NavItem({ to, label, icon, active, collapsed, badge, quiet, index, onNavigate }: NavItemProps) {
  const hasBadge = !!badge && !!(badge.dot || badge.sticker || badge.count)
  return (
    <li className="sb-rise group/item relative" style={{ animationDelay: `${index * 50}ms` }}>
      <Link
        to={to as never}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        aria-label={collapsed ? label : undefined}
        className={cn(
          'sb-focus sb-icon-wiggle relative z-10 flex w-full items-center gap-3 rounded-[3px] border-[3px] border-transparent text-left transition-[transform,box-shadow,border-color] duration-150',
          quiet ? 'p-1.5' : 'p-[3px]',
          !active && !quiet && 'hover:-translate-x-px hover:border-[var(--sb-ink)] hover:shadow-[var(--sb-hard)]',
          !active && quiet && 'hover:border-[var(--sb-ink)] hover:shadow-[var(--sb-hard-xs)]',
          active && quiet && 'border-[var(--sb-ink)] bg-primary/30',
          collapsed && 'justify-center',
        )}
      >
        <span
          className={cn(
            'sb-wiggle-target grid shrink-0 place-items-center rounded-[2px] transition-colors',
            quiet ? 'size-7' : 'size-10 border-[3px] border-[var(--sb-ink)]',
            !quiet && (active ? 'bg-background text-foreground' : 'bg-[var(--sb-paper)] group-hover/item:bg-primary group-hover/item:text-primary-foreground'),
          )}
        >
          {icon}
        </span>
        {!collapsed && (
          <span className={cn('sb-display flex-1 truncate whitespace-nowrap text-[14px]', active && !quiet && 'text-primary-foreground')}>
            {label}
          </span>
        )}
        {hasBadge && !collapsed && <span className="flex items-center pr-1"><Badge badge={badge} collapsed={false} /></span>}
      </Link>
      {hasBadge && collapsed && <Badge badge={badge} collapsed />}
      {collapsed && (
        <span role="tooltip" className="sb-label pointer-events-none absolute left-full top-1/2 z-50 ml-4 -translate-y-1/2 -rotate-2 whitespace-nowrap border-[3px] border-[var(--sb-ink)] bg-warning px-2 py-1 text-[10px] text-primary-foreground opacity-0 shadow-[var(--sb-hard-xs)] transition-opacity duration-150 group-hover/item:opacity-100 group-focus-within/item:opacity-100">
          {label}
        </span>
      )}
    </li>
  )
}
