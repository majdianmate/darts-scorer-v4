import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { NavItem, type NavBadge } from './nav-item'
import { useCurrentUser } from '#/features/auth/hooks/use-current-user'

export interface MenuEntry {
  to: string
  label: string
  icon: ReactNode
  badge?: NavBadge
  admin?: boolean
}

interface MenuListProps {
  items: MenuEntry[]
  activeTo: string | null
  collapsed: boolean
  onNavigate?: () => void
  /** Csendesebb stílus (MORE szekció): nincs csúszó jelölő. */
  quiet?: boolean
}

/**
 * A fő menü. Az aktív elem mögötti turquoise jelölő egyetlen elem, ami csúszik az új helyre.
 */
export function MenuList({ items, activeTo, collapsed, onNavigate, quiet }: MenuListProps) {
  const list = useRef<HTMLUListElement>(null)
  const [box, setBox] = useState<{ top: number; height: number } | null>(null)
  const activeIndex = items.findIndex((i) => i.to === activeTo)

  const { profile: me } = useCurrentUser()

  useLayoutEffect(() => {
    const ul = list.current
    if (!ul) return
    const measure = () => {
      // Csak a menüelemeket (li) nézzük, a csúszó jelölőt (span) nem
      const el = ul.querySelectorAll<HTMLElement>(':scope > li')[activeIndex]
      setBox(el ? { top: el.offsetTop, height: el.offsetHeight } : null)
    }
    measure()
    // Összecsukáskor a sorok mérete animálva változik, ezért újramérünk
    const ro = new ResizeObserver(measure)
    ro.observe(ul)
    return () => ro.disconnect()
  }, [activeIndex, collapsed, items.length])

  return (
    <ul ref={list} className="relative flex flex-col gap-1.5">
      {box && !quiet && (
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-x-px z-0 overflow-hidden rounded-[3px] border-[3px] border-[var(--sb-ink)] bg-primary shadow-[var(--sb-hard)] transition-[top,height] duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)]"
          style={{ top: box.top - 3, height: box.height + 6 }}
        >
          <span className="absolute right-0 top-0 size-4 bg-warning [clip-path:polygon(0_0,100%_0,100%_100%)]" />
        </span>
      )}
      {items.map((item, i) => {
        if((item.admin && me?.isAdmin) || !item.admin) {
          return (
            <NavItem key={item.to} {...item} index={i} active={item.to === activeTo} collapsed={collapsed} onNavigate={onNavigate} quiet={quiet} />
          )
        }
      })}
    </ul>
  )
}
