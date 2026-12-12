import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from '@tanstack/react-router'
import { Ellipsis, LogOut, Settings, UserRound } from 'lucide-react'
import { useCurrentUser } from '#/features/auth/hooks/use-current-user'
import { useSignOut } from '#/features/auth/hooks/use-sign-out'
import { cn } from '#/lib/utils'
import { PlayerAvatar } from '#/components/player-avatar'
import { useEquippedFrame } from '#/features/shop/hooks/use-cosmetics'

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?'

function Avatar({ name, image, userId, size }: { name: string; image: string | null; userId: string; size: number }) {
  const frame = useEquippedFrame(userId)
  if (frame) return <PlayerAvatar name={name} image={image} userId={userId} shape="circle" size={size} fallbackClassName="sb-display bg-[var(--dark-cyan)] text-[11px] text-white" />
  return (
    <span className="sb-halftone-ring grid shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-[var(--sb-ink)] bg-[var(--dark-cyan)] p-[3px]" style={{ width: size, height: size }}>
      {image ? (
        <img src={image} alt="" className="size-full rounded-full object-cover" />
      ) : (
        <span className="sb-display grid size-full place-items-center rounded-full bg-[var(--dark-cyan)] text-[11px] text-white">{initials(name)}</span>
      )}
    </span>
  )
}

export function UserCard({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { profile } = useCurrentUser()
  const signOut = useSignOut()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false) // a kilépő animáció végéig bent marad
  const root = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const avatarBtn = useRef<HTMLButtonElement>(null)
  // Összecsukott sávnál a menü a sávon kívülre kerül (portal), ezért a helyét az avatarhoz mérjük
  const [pos, setPos] = useState<{ left: number; bottom: number } | null>(null)

  useEffect(() => {
    if (open) { setMounted(true); return }
    const t = setTimeout(() => setMounted(false), 180)
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (!root.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  const toggle = () => {
    if (!open && collapsed && avatarBtn.current) {
      const r = avatarBtn.current.getBoundingClientRect()
      setPos({ left: r.right + 14, bottom: window.innerHeight - r.bottom })
    }
    setOpen((o) => !o)
  }

  if (!profile) return null

  const item = 'sb-focus sb-display flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-[12px] hover:bg-primary hover:text-primary-foreground'

  const menuItems = (
    <>
      <Link role="menuitem" to={'/settings' as never} onClick={() => { setOpen(false); onNavigate?.() }} className={item}><UserRound className="size-4" strokeWidth={2.5} /> Profile</Link>
      <Link role="menuitem" to={'/settings' as never} onClick={() => { setOpen(false); onNavigate?.() }} className={cn(item, 'border-t-[3px] border-[var(--sb-ink)]')}><Settings className="size-4" strokeWidth={2.5} /> Settings</Link>
      <button type="button" role="menuitem" disabled={signOut.isPending} onClick={() => signOut.mutate(undefined)}
        className={cn(item, 'border-t-[3px] border-[var(--sb-ink)] text-destructive hover:bg-destructive hover:text-white')}>
        <LogOut className="size-4" strokeWidth={2.5} /> Sign out
      </button>
    </>
  )

  return (
    <div ref={root} className="relative">
      {mounted && collapsed && pos &&
        createPortal(
          // A `.sb` osztály adja a menü színeit / árnyékát, mert a portal a sávon kívülre kerül; a sáv `overflow-hidden`-je így nem vágja le
          <div className="sb" style={{ position: 'fixed', left: pos.left, bottom: pos.bottom, zIndex: 70 }}>
            <div ref={menuRef} role="menu" className={cn('w-52 border-[3px] border-[var(--sb-ink)] bg-background text-foreground shadow-[var(--sb-hard)]', open ? 'sb-menu-in' : 'sb-menu-out')}>
              {menuItems}
            </div>
          </div>,
          document.body,
        )}
      {mounted && !collapsed && (
        <div role="menu" className={cn('absolute inset-x-0 bottom-full z-50 mb-3 border-[3px] border-[var(--sb-ink)] bg-background shadow-[var(--sb-hard)]', open ? 'sb-menu-in' : 'sb-menu-out')}>
          {menuItems}
        </div>
      )}

      {collapsed ? (
        <button ref={avatarBtn} type="button" aria-label="Account menu" aria-expanded={open} aria-haspopup="menu" onClick={toggle} className="sb-focus sb-press mx-auto block rounded-full">
          <Avatar name={profile.displayName} image={profile.image} userId={profile.id} size={48} />
        </button>
      ) : (
        <div className="sb-press flex items-center gap-3 border-[3px] border-[var(--sb-ink)] bg-background p-2">
          <Avatar name={profile.displayName} image={profile.image} userId={profile.id} size={44} />
          <div className="min-w-0 flex-1">
            <p className="sb-display truncate text-[13px] leading-tight">{profile.name}</p>
            <p className="sb-mono truncate text-[10px] text-muted-foreground">@{profile.username}</p>
          </div>
          <button type="button" aria-label="Account menu" aria-expanded={open} aria-haspopup="menu" onClick={toggle}
            className="sb-focus sb-press-sm grid size-8 shrink-0 place-items-center border-[3px] border-[var(--sb-ink)] bg-background hover:bg-primary hover:text-primary-foreground">
            <Ellipsis className="size-4" strokeWidth={3} />
          </button>
        </div>
      )}
    </div>
  )
}
