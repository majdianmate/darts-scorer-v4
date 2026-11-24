import { useState } from 'react'
import { ListMusic, Music, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { cn } from '#/lib/utils'
import { SpotifyBrowser } from './spotify-browser'
import { useSpotify } from './spotify-provider'

const btn =
  'sb-focus sb-press-sm flex shrink-0 items-center justify-center whitespace-nowrap rounded-[2px] border-[3px] border-[var(--sb-ink)] bg-background hover:bg-primary hover:text-primary-foreground'

/** Sidebar lejátszó: nincs kapcsolat → Connect gomb; különben nézet + vezérlők + böngésző. */
export function SpotifyPlayer({ collapsed }: { collapsed: boolean }) {
  const s = useSpotify()
  const [open, setOpen] = useState(false)

  if (!s.configured) return null

  if (!s.connected) {
    return (
      <button type="button" onClick={s.connect} title="Connect Spotify" className={cn('sb-focus sb-press-sm flex items-center gap-2 rounded-[2px] border-[3px] border-[var(--sb-ink)] bg-[#1DB954] font-black uppercase text-black', collapsed ? 'h-11 justify-center' : 'px-3 py-2.5 text-sm')}>
        <Music className="size-[18px]" strokeWidth={2.5} />
        {!collapsed && 'Connect Spotify'}
      </button>
    )
  }

  const pct = s.duration > 0 ? Math.min(100, (s.position / s.duration) * 100) : 0
  const PlayPause = s.paused ? Play : Pause

  return (
    <>
      {collapsed ? (
        <div className="flex flex-col gap-2">
          <button type="button" aria-label="Browse Spotify" onClick={() => setOpen(true)} className={cn(btn, 'h-11')}>
            <ListMusic className="size-[18px]" strokeWidth={2.5} />
          </button>
          <button type="button" aria-label={s.paused ? 'Play' : 'Pause'} onClick={s.toggle} disabled={!s.track} className={cn(btn, 'h-11 disabled:opacity-40')}>
            <PlayPause className="size-[18px]" strokeWidth={2.5} />
          </button>
        </div>
      ) : (
        <div className="rounded-[2px] border-[3px] border-[var(--sb-ink)] bg-background p-2.5 shadow-[var(--sb-hard)]">
          <div className="flex items-center gap-2.5">
            {s.track?.image ? (
              <img src={s.track.image} alt="" className="size-11 shrink-0 border-2 border-[var(--sb-ink)] object-cover" />
            ) : (
              <span className="grid size-11 shrink-0 place-items-center border-2 border-[var(--sb-ink)] bg-[#1DB954] text-black"><Music className="size-5" strokeWidth={2.5} /></span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-black">{s.track?.name ?? 'Nothing playing'}</span>
              <span className="block truncate font-mono text-[11px] font-bold text-muted-foreground">{s.track?.artists ?? (s.ready ? 'Pick something to play' : 'Starting player…')}</span>
            </span>
          </div>
          <div className="mt-2 h-1.5 border-2 border-[var(--sb-ink)] bg-muted">
            <div className="h-full bg-[#1DB954]" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <button type="button" aria-label="Previous" onClick={s.previous} disabled={!s.track} className={cn(btn, 'size-9 disabled:opacity-40')}><SkipBack className="size-4" strokeWidth={3} /></button>
            <button type="button" aria-label={s.paused ? 'Play' : 'Pause'} onClick={s.toggle} disabled={!s.track} className={cn(btn, 'size-9 bg-primary text-primary-foreground disabled:opacity-40')}><PlayPause className="size-4" strokeWidth={3} /></button>
            <button type="button" aria-label="Next" onClick={s.next} disabled={!s.track} className={cn(btn, 'size-9 disabled:opacity-40')}><SkipForward className="size-4" strokeWidth={3} /></button>
            <button type="button" onClick={() => setOpen(true)} className={cn(btn, 'ml-auto h-9 gap-1.5 px-2.5 text-[11px] font-black uppercase leading-none')}>
              <ListMusic className="size-4 shrink-0" strokeWidth={3} />
              <span>Browse</span>
            </button>
          </div>
        </div>
      )}
      {s.error && !collapsed && <p className="text-xs font-bold text-destructive">{s.error}</p>}
      {open && <SpotifyBrowser onClose={() => setOpen(false)} />}
    </>
  )
}