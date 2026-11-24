import { Music } from 'lucide-react'
import { useSpotify } from './spotify-provider'

export function SpotifyCard() {
  const s = useSpotify()
  return (
    <section className="border-[3px] border-foreground bg-card p-5 shadow-[6px_6px_0_0_var(--foreground)]">
      <h2 className="flex items-center gap-2 text-xl font-black uppercase"><Music className="size-5" strokeWidth={3} /> Spotify</h2>
      <p className="mt-2 text-sm font-bold text-muted-foreground">
        {!s.configured
          ? 'Spotify is not configured (VITE_SPOTIFY_CLIENT_ID is missing).'
          : s.connected
            ? 'Connected. Use the player in the sidebar to play music. Spotify Premium is required.'
            : 'Connect your Spotify Premium account to play music while you play darts.'}
      </p>
      {s.error && <p className="mt-2 text-sm font-bold text-destructive">{s.error}</p>}
      {s.configured && (
        <button
          type="button"
          onClick={s.connected ? s.disconnect : s.connect}
          className={`mt-4 border-[3px] border-foreground px-4 py-2 text-sm font-black uppercase shadow-[3px_3px_0_0_var(--foreground)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${s.connected ? 'bg-background' : 'bg-[#1DB954] text-black'}`}
        >
          {s.connected ? 'Disconnect' : 'Connect Spotify'}
        </button>
      )}
    </section>
  )
}