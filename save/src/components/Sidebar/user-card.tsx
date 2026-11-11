import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Ellipsis, LogOut, Settings, UserRound } from 'lucide-react'
import { useCurrentUser } from '#/features/auth/hooks/use-current-user'
import { useSignOut } from '#/features/auth/hooks/use-sign-out'
import { cn } from '#/lib/utils'

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?'

function Avatar({ name, image, className }: { name: string; image: string | null; className?: string }) {
  return (
    <span className={cn('sb-halftone-ring grid shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-[var(--sb-ink)] bg-[var(--dark-cyan)] p-[3px]', className)}>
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

  useEffect(() => {
    if (open) { setMounted(true); return }
    const t = setTimeout(() => setMounted(false), 180)
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  if (!profile) return null

  const item = 'sb-focus sb-display flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-[12px] hover:bg-primary hover:text-primary-foreground'

  return (
    <div ref={root} className="relative">
      {mounted && (
        <div role="menu" className={cn(
          'absolute bottom-full z-50 mb-3 border-[3px] border-[var(--sb-ink)] bg-background shadow-[var(--sb-hard)]',
          collapsed ? 'left-0 w-52' : 'inset-x-0',
          open ? 'sb-menu-in' : 'sb-menu-out',
        )}>
          <Link role="menuitem" to={'/settings' as never} onClick={() => { setOpen(false); onNavigate?.() }} className={item}><UserRound className="size-4" strokeWidth={2.5} /> Profile</Link>
          <Link role="menuitem" to={'/settings' as never} onClick={() => { setOpen(false); onNavigate?.() }} className={cn(item, 'border-t-[3px] border-[var(--sb-ink)]')}><Settings className="size-4" strokeWidth={2.5} /> Settings</Link>
          <button type="button" role="menuitem" disabled={signOut.isPending} onClick={() => signOut.mutate(undefined)}
            className={cn(item, 'border-t-[3px] border-[var(--sb-ink)] text-destructive hover:bg-destructive hover:text-white')}>
            <LogOut className="size-4" strokeWidth={2.5} /> Sign out
          </button>
        </div>
      )}

      {collapsed ? (
        <button type="button" aria-label="Account menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="sb-focus sb-press mx-auto block rounded-full">
          <Avatar name={profile.displayName} image={profile.image} className="size-12" />
        </button>
      ) : (
        <div className="sb-press flex items-center gap-3 border-[3px] border-[var(--sb-ink)] bg-background p-2">
          <Avatar name={profile.displayName} image={profile.image} className="size-11" />
          <div className="min-w-0 flex-1">
            <p className="sb-display truncate text-[13px] leading-tight">{profile.name}</p>
            <p className="sb-mono truncate text-[10px] text-muted-foreground">@{profile.username}</p>
          </div>
          <button type="button" aria-label="Account menu" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((o) => !o)}
            className="sb-focus sb-press-sm grid size-8 shrink-0 place-items-center border-[3px] border-[var(--sb-ink)] bg-background hover:bg-primary hover:text-primary-foreground">
            <Ellipsis className="size-4" strokeWidth={3} />
          </button>
        </div>
      )}
    </div>
  )
}
