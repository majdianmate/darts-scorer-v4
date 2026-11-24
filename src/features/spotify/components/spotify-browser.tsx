import { useEffect, useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ListMusic, Play, Search, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import { spotifyApi } from '../lib/spotify-api'
import { useSpotify } from './spotify-provider'

interface Img {
  url: string
}
interface Playlist {
  id: string
  name: string
  uri: string
  images?: Img[] | null
}
interface TrackItem {
  id: string
  name: string
  uri: string
  artists: { name: string }[]
  album: { images: Img[] }
}
interface SearchResult {
  tracks?: { items: (TrackItem | null)[] }
  playlists?: { items: (Playlist | null)[] }
}

const small = (imgs?: Img[] | null) => imgs?.at(-1)?.url ?? null

function Row({ img, title, sub, onPlay }: { img: string | null; title: string; sub?: string; onPlay: () => void }) {
  return (
    <li>
      <button type="button" onClick={onPlay} className="group flex w-full items-center gap-3 border-2 border-transparent p-2 text-left hover:border-foreground hover:bg-muted">
        {img ? <img src={img} alt="" className="size-11 shrink-0 border-2 border-foreground object-cover" /> : <span className="grid size-11 shrink-0 place-items-center border-2 border-foreground bg-muted"><ListMusic className="size-5" /></span>}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-black">{title}</span>
          {sub && <span className="block truncate font-mono text-[11px] font-bold text-muted-foreground">{sub}</span>}
        </span>
        <Play className="size-4 shrink-0 opacity-0 group-hover:opacity-100" strokeWidth={3} />
      </button>
    </li>
  )
}

/** Felugró ablak: saját playlistek + keresés (számok és playlistek). */
export function SpotifyBrowser({ onClose }: { onClose: () => void }) {
  const { play, ready } = useSpotify()
  const [tab, setTab] = useState<'playlists' | 'search'>('playlists')
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const playlists = useQuery({
    queryKey: ['spotify', 'playlists'],
    queryFn: () => spotifyApi<{ items: (Playlist | null)[] }>('/me/playlists?limit=50'),
    staleTime: 60_000,
  })
  const search = useQuery({
    queryKey: ['spotify', 'search', query],
    queryFn: () => spotifyApi<SearchResult>(`/search?q=${encodeURIComponent(query)}&type=track,playlist&limit=10`),
    enabled: query.length > 1,
    staleTime: 60_000,
  })

  const start = (target: Parameters<typeof play>[0]) => {
    void play(target)
    onClose()
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setQuery(text.trim())
    setTab('search')
  }

  const myPlaylists = (playlists.data?.items ?? []).filter((p): p is Playlist => !!p)
  const tracks = (search.data?.tracks?.items ?? []).filter((t): t is TrackItem => !!t)
  const found = (search.data?.playlists?.items ?? []).filter((p): p is Playlist => !!p)

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Spotify"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[80dvh] w-full max-w-lg flex-col overflow-hidden border-[3px] border-foreground bg-card text-foreground shadow-[6px_6px_0_0_var(--foreground)]"
      >
        <div className="flex items-center gap-2 border-b-[3px] border-foreground p-3">
          <form onSubmit={submit} className="flex min-w-0 flex-1 items-center gap-2 border-[3px] border-foreground bg-background px-2">
            <Search className="size-4 shrink-0" strokeWidth={3} />
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search songs or playlists" className="h-9 min-w-0 flex-1 bg-transparent text-sm font-bold outline-none" autoFocus />
          </form>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-10 shrink-0 place-items-center border-[3px] border-foreground bg-background hover:bg-primary hover:text-primary-foreground">
            <X className="size-4" strokeWidth={3} />
          </button>
        </div>

        <div className="flex border-b-[3px] border-foreground">
          {(['playlists', 'search'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={cn('flex-1 py-2 font-mono text-xs font-black uppercase tracking-wider', tab === t ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}>
              {t === 'playlists' ? 'My playlists' : 'Search'}
            </button>
          ))}
        </div>

        {!ready && <p className="border-b-2 border-foreground bg-warning/30 px-3 py-2 text-xs font-bold">The player is starting… playback will work in a moment.</p>}

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {tab === 'playlists' ? (
            playlists.isPending ? (
              <p className="p-4 text-sm font-bold text-muted-foreground">Loading…</p>
            ) : playlists.error ? (
              <p className="p-4 text-sm font-bold text-destructive">{(playlists.error as Error).message}</p>
            ) : myPlaylists.length === 0 ? (
              <p className="p-4 text-sm font-bold text-muted-foreground">No playlists found.</p>
            ) : (
              <ul>{myPlaylists.map((p) => <Row key={p.id} img={small(p.images)} title={p.name} sub="Playlist" onPlay={() => start({ contextUri: p.uri })} />)}</ul>
            )
          ) : query.length < 2 ? (
            <p className="p-4 text-sm font-bold text-muted-foreground">Type something and press Enter.</p>
          ) : search.isFetching ? (
            <p className="p-4 text-sm font-bold text-muted-foreground">Searching…</p>
          ) : search.error ? (
            <p className="p-4 text-sm font-bold text-destructive">{(search.error as Error).message}</p>
          ) : tracks.length + found.length === 0 ? (
            <p className="p-4 text-sm font-bold text-muted-foreground">Nothing found.</p>
          ) : (
            <>
              {tracks.length > 0 && <p className="px-2 pt-2 font-mono text-[10px] font-black uppercase tracking-widest text-muted-foreground">Songs</p>}
              <ul>{tracks.map((t) => <Row key={t.id} img={small(t.album.images)} title={t.name} sub={t.artists.map((a) => a.name).join(', ')} onPlay={() => start({ uris: [t.uri] })} />)}</ul>
              {found.length > 0 && <p className="px-2 pt-3 font-mono text-[10px] font-black uppercase tracking-widest text-muted-foreground">Playlists</p>}
              <ul>{found.map((p) => <Row key={p.id} img={small(p.images)} title={p.name} sub="Playlist" onPlay={() => start({ contextUri: p.uri })} />)}</ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}