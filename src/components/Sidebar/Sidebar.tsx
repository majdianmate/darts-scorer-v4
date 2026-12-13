import { useEffect, useState, type ReactNode } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { CardSim, ChevronsLeft, ChevronsRight, CircleHelp, Coins, Dices, LayoutDashboard, Megaphone, Menu, Settings, Shield, ShoppingBag, Swords, Target, Users, X } from 'lucide-react'
import { useIncomingRequests } from '#/features/friends/hooks/use-friends'
import { useOpenBets } from '#/features/bets/hooks/use-bets'
import { useWallet } from '#/features/wallet/hooks/use-wallet'
import { cn } from '#/lib/utils'
import { useApplyPalette } from '#/features/shop/hooks/use-apply-palette'
import { applyStoredReduceMotion } from '#/features/auth/components/settings/use-reduce-motion'
import { useLiveMatch } from './live-match'
import { LiveMatchCard } from './live-match-card'
import { SidebarWallet } from './sidebar-wallet'
import { MenuList, type MenuEntry } from './menu-list'
import { SectionLabel } from './section-label'
import { ThemeSwitch } from './theme-switch'
import { UserCard } from './user-card'
import { useMedia } from './use-media'
import { useThemeMode } from './use-theme-mode'
import '#/features/match/match.css'
import './sidebar.css'

const COLLAPSE_KEY = 'sidebar-collapsed'
const readCollapsed = () => { try { return localStorage.getItem(COLLAPSE_KEY) === '1' } catch { return false } }

const ICON = { className: 'size-[18px]', strokeWidth: 2.5 } as const

// Ide jön majd a klub-meghívók száma, ha kész a klubrendszer.
const CLUB_INVITES = 0
// Ha új patch notes jelenik meg, állítsd igazra (vagy kösd valódi adathoz): "NEW" matrica lesz rajta.
const PATCH_NOTES_UNREAD = false

/** Elrendezés: bal oldalt a sidebar, mellette a tartalom (children). */
export function Sidebar({ children }: { children: ReactNode }) {
  const isDesktop = useMedia('(min-width: 1024px)')
  const [collapsedPref, setCollapsedPref] = useState(readCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileMounted, setMobileMounted] = useState(false)
  const [themeMode, setThemeMode] = useThemeMode()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const { data: incoming } = useIncomingRequests()
  const liveMatch = useLiveMatch()
  const { data: wallet } = useWallet()
  const { data: openBets } = useOpenBets()

  const collapsed = isDesktop && collapsedPref

  useEffect(() => { applyStoredReduceMotion() }, [])
  useApplyPalette()

  useEffect(() => { try { localStorage.setItem(COLLAPSE_KEY, collapsedPref ? '1' : '0') } catch { /* nincs tároló */ } }, [collapsedPref])
  useEffect(() => setMobileOpen(false), [pathname])
  useEffect(() => {
    if (mobileOpen) { setMobileMounted(true); return }
    const t = setTimeout(() => setMobileMounted(false), 300)
    return () => clearTimeout(t)
  }, [mobileOpen])
  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  const menu: MenuEntry[] = [
    { to: '/', label: 'Dashboard', icon: <LayoutDashboard {...ICON} /> },
    { to: '/clubs', label: 'Clubs', icon: <Shield {...ICON} />, badge: { count: CLUB_INVITES } },
    { to: '/match', label: 'Match', icon: <Swords {...ICON} />, badge: { dot: !!liveMatch } },
    { to: '/friends', label: 'Friends', icon: <Users {...ICON} />, badge: { count: incoming?.length ?? 0 } },
    // Pont a jelvényen: a mai napi jutalom még felvehető
    { to: '/bets', label: 'Bets', icon: <Dices {...ICON} />, badge: { count: openBets?.length ?? 0 } },
    { to: '/wallet', label: 'Wallet', icon: <Coins {...ICON} />, badge: { dot: !!wallet && !wallet.claimedToday } },
    { to: '/shop', label: 'Shop', icon: <ShoppingBag {...ICON} /> },
    { to: '/cards', label: 'Collection', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-playing-cards-fan preview-icon"><path d="M12.65 7.65a2 2 0 0 1 2.629-1.046l5.51 2.374a2 2 0 0 1 1.046 2.628l-3.957 9.184a2 2 0 0 1-2.628 1.046l-5.51-2.374a2 2 0 0 1-1.046-2.628z"/><path d="M18 7.777V4a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v10a2 2 0 0 0 1.137 1.805"/><path d="m8 4.389-4.364.809a2 2 0 0 0-1.602 2.33l1.822 9.833a2 2 0 0 0 2.331 1.602l2.542-.47"/></svg> },
  ]
  const more: MenuEntry[] = [
    { to: '/settings', label: 'Settings', icon: <Settings {...ICON} /> },
    { to: '/patch-notes', label: 'Patch notes', icon: <Megaphone {...ICON} />, badge: PATCH_NOTES_UNREAD ? { sticker: 'NEW' } : undefined },
    { to: '/help', label: 'Help', icon: <CircleHelp {...ICON} /> },
  ]
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`))
  const activeTo = menu.find((m) => isActive(m.to))?.to ?? null
  const close = () => setMobileOpen(false)

  const ToggleIcon = collapsed ? ChevronsRight : ChevronsLeft

  const aside = (
    <aside
      aria-label="Main navigation"
      className={cn(
        'sb relative flex h-full shrink-0 flex-col overflow-hidden border-r-[3px] border-[var(--sb-ink)] bg-[var(--sb-paper)] text-foreground transition-[width] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]',
        collapsed ? 'w-[76px]' : 'w-[280px]',
      )}
    >
      <div className="sb-rise border-b-[3px] border-[var(--sb-ink)] px-3 pb-3.5 pt-4">
        <div className={cn('flex items-center gap-3', collapsed && 'flex-col')}>
          <Link to="/" onClick={close} aria-label="Darts Scorer" className="sb-focus flex min-w-0 flex-1 items-center gap-3">
            <span className="grid size-11 shrink-0 -rotate-3 place-items-center rounded-[2px] border-[3px] border-[var(--sb-ink)] bg-primary text-primary-foreground shadow-[var(--sb-hard)] transition-transform duration-300 hover:rotate-3">
              <Target className="size-6" strokeWidth={2.5} />
            </span>
            {!collapsed && (
              <span className="min-w-0">
                <span className="sb-display block whitespace-nowrap text-[17px] leading-[0.95]">Darts<br />Scorer</span>
                <span className="sb-label mt-1 block whitespace-nowrap text-[9px] tracking-[0.28em] text-muted-foreground">Match control</span>
              </span>
            )}
          </Link>
          {isDesktop ? (
            <button type="button" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} onClick={() => setCollapsedPref((c) => !c)}
              className="sb-focus sb-press-sm grid size-9 shrink-0 place-items-center rounded-[2px] border-[3px] border-[var(--sb-ink)] bg-background hover:bg-primary hover:text-primary-foreground">
              <ToggleIcon className="size-4" strokeWidth={3} />
            </button>
          ) : (
            <button type="button" aria-label="Close menu" onClick={close}
              className="sb-focus sb-press-sm grid size-9 shrink-0 place-items-center rounded-[2px] border-[3px] border-[var(--sb-ink)] bg-background">
              <X className="size-4" strokeWidth={3} />
            </button>
          )}
        </div>
      </div>

      <div className={cn('flex flex-1 flex-col gap-6 overflow-y-auto overflow-x-hidden pb-5 pt-4', collapsed ? 'px-3' : 'px-3')}>
        <nav aria-label="Menu" className="flex flex-col gap-2">
          <SectionLabel collapsed={collapsed}>Menu</SectionLabel>
          <MenuList items={menu} activeTo={activeTo} collapsed={collapsed} onNavigate={close} />
        </nav>

        <section aria-label="Live match" className="flex flex-col gap-2">
          <SectionLabel collapsed={collapsed}>Quick</SectionLabel>
          <LiveMatchCard match={liveMatch} collapsed={collapsed} onNavigate={close} />
        </section>

        <nav aria-label="More" className="mt-auto flex flex-col gap-2">
          <SectionLabel collapsed={collapsed}>More</SectionLabel>
          <MenuList items={more} activeTo={more.find((m) => isActive(m.to))?.to ?? null} collapsed={collapsed} onNavigate={close} quiet />
        </nav>
      </div>

      <div className="flex flex-col gap-3 border-t-[3px] border-[var(--sb-ink)] p-3">
        <SidebarWallet collapsed={collapsed} onNavigate={close} />
        <ThemeSwitch mode={themeMode} onChange={setThemeMode} collapsed={collapsed} />
        <UserCard collapsed={collapsed} onNavigate={close} />
      </div>
    </aside>
  )

  return (
    <div className="flex min-h-screen">
      {isDesktop ? (
        <div className="sticky top-0 h-screen shrink-0">{aside}</div>
      ) : (
        mobileMounted && (
          <div className="fixed inset-0 z-50 flex">
            <div className={cn('absolute inset-0 bg-[color-mix(in_oklab,var(--jet)_65%,transparent)]', mobileOpen ? 'sb-fade-in' : 'sb-fade-out')} onClick={close} />
            <div className={cn('relative h-full transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]', mobileOpen ? 'translate-x-0' : '-translate-x-full')}>{aside}</div>
          </div>
        )
      )}

      <div className="min-w-0 flex-1">
        {!isDesktop && (
          <div className="sb sticky top-0 z-40 flex items-center gap-3 border-b-[3px] border-[var(--sb-ink)] bg-[var(--sb-paper)] px-4 py-3">
            <button type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)}
              className="sb-focus sb-press-sm grid size-10 place-items-center border-[3px] border-[var(--sb-ink)] bg-primary text-primary-foreground">
              <Menu className="size-5" strokeWidth={3} />
            </button>
            <span className="sb-display text-[16px]">Darts Scorer</span>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}

export default Sidebar
