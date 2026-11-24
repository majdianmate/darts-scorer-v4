import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { spotifyApi } from '../lib/spotify-api'
import { clearAuth, exchangeCode, getToken, hasAuth, spotifyConfigured, startLogin } from '../lib/spotify-auth'

interface SdkTrack {
  uri: string
  name: string
  artists: { name: string }[]
  album: { images: { url: string }[] }
}
interface SdkState {
  paused: boolean
  position: number
  duration: number
  track_window: { current_track: SdkTrack | null }
}
interface SdkPlayer {
  connect(): Promise<boolean>
  disconnect(): void
  addListener(event: string, cb: (data: never) => void): boolean
  togglePlay(): Promise<void>
  nextTrack(): Promise<void>
  previousTrack(): Promise<void>
  seek(ms: number): Promise<void>
  setVolume(v: number): Promise<void>
  activateElement(): Promise<void>
}

declare global {
  interface Window {
    Spotify?: {
      Player: new (o: { name: string; getOAuthToken: (cb: (t: string) => void) => void; volume?: number }) => SdkPlayer
    }
    onSpotifyWebPlaybackSDKReady?: () => void
  }
}

export interface NowPlaying {
  uri: string
  name: string
  artists: string
  image: string | null
}
export type PlayTarget = { contextUri: string } | { uris: string[] }

interface SpotifyCtx {
  configured: boolean
  connected: boolean
  ready: boolean
  error: string | null
  paused: boolean
  track: NowPlaying | null
  position: number
  duration: number
  connect: () => void
  disconnect: () => void
  completeLogin: (code: string, state: string | undefined) => Promise<void>
  toggle: () => void
  next: () => void
  previous: () => void
  seek: (ms: number) => void
  play: (target: PlayTarget) => Promise<void>
}

const Ctx = createContext<SpotifyCtx | null>(null)

export function useSpotify() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useSpotify must be used inside <SpotifyProvider>')
  return c
}

const SDK_SRC = 'https://sdk.scdn.co/spotify-player.js'

/** Spotify kapcsolat + Web Playback SDK lejátszó az egész appra (a lejátszás oldalváltáskor is megy). */
export function SpotifyProvider({ children }: { children: ReactNode }) {
  const configured = spotifyConfigured()
  const [connected, setConnected] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paused, setPaused] = useState(true)
  const [track, setTrack] = useState<NowPlaying | null>(null)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)

  const playerRef = useRef<SdkPlayer | null>(null)
  const deviceRef = useRef<string | null>(null)
  const anchor = useRef({ pos: 0, at: 0, paused: true })

  // SSR-barát: a tárolót csak a kliensen olvassuk
  useEffect(() => setConnected(hasAuth()), [])

  useEffect(() => {
    if (!connected) return
    let cancelled = false
    let player: SdkPlayer | null = null

    const init = () => {
      if (cancelled || !window.Spotify) return
      player = new window.Spotify.Player({
        name: 'Darts Scorer',
        volume: 0.5,
        getOAuthToken: (cb) => {
          void getToken().then((t) => t && cb(t))
        },
      })
      player.addListener('ready', ((d: { device_id: string }) => {
        deviceRef.current = d.device_id
        setReady(true)
      }) as (d: never) => void)
      player.addListener('not_ready', (() => setReady(false)) as (d: never) => void)
      player.addListener('player_state_changed', ((s: SdkState | null) => {
        if (!s) {
          setTrack(null)
          setPaused(true)
          return
        }
        const t = s.track_window.current_track
        setTrack(t ? { uri: t.uri, name: t.name, artists: t.artists.map((a) => a.name).join(', '), image: t.album.images.at(-1)?.url ?? null } : null)
        setPaused(s.paused)
        setDuration(s.duration)
        setPosition(s.position)
        anchor.current = { pos: s.position, at: Date.now(), paused: s.paused }
      }) as (d: never) => void)
      player.addListener('initialization_error', (() => setError('This browser is not supported.')) as (d: never) => void)
      player.addListener('authentication_error', (() => setError('Spotify authentication failed. Reconnect in Settings.')) as (d: never) => void)
      player.addListener('account_error', (() => setError('Spotify Premium is required for playback.')) as (d: never) => void)
      player.addListener('playback_error', ((e: { message?: string }) => setError(e.message ?? 'Playback error.')) as (d: never) => void)
      playerRef.current = player
      void player.connect()
    }

    if (window.Spotify) init()
    else {
      window.onSpotifyWebPlaybackSDKReady = init
      if (!document.getElementById('spotify-sdk')) {
        const s = document.createElement('script')
        s.id = 'spotify-sdk'
        s.src = SDK_SRC
        s.async = true
        document.body.appendChild(s)
      }
    }

    return () => {
      cancelled = true
      player?.disconnect()
      playerRef.current = null
      deviceRef.current = null
      setReady(false)
    }
  }, [connected])

  // A pozíció a két SDK-esemény között is halad
  useEffect(() => {
    const id = setInterval(() => {
      const a = anchor.current
      if (!a.paused) setPosition(Math.min(duration, a.pos + (Date.now() - a.at)))
    }, 500)
    return () => clearInterval(id)
  }, [duration])

  const activate = () => void playerRef.current?.activateElement()

  const connect = useCallback(() => {
    setError(null)
    startLogin().catch((e: unknown) => setError(e instanceof Error ? e.message : 'Could not start the login.'))
  }, [])

  const disconnect = useCallback(() => {
    clearAuth()
    setConnected(false)
    setTrack(null)
    setPaused(true)
    setError(null)
  }, [])

  const completeLogin = useCallback(async (code: string, state: string | undefined) => {
    await exchangeCode(code, state)
    setError(null)
    setConnected(true)
  }, [])

  const play = useCallback(async (target: PlayTarget) => {
    const device = deviceRef.current
    if (!device) {
      setError('The player is still starting. Try again in a moment.')
      return
    }
    activate()
    try {
      setError(null)
      await spotifyApi(`/me/player/play?device_id=${device}`, {
        method: 'PUT',
        body: JSON.stringify('contextUri' in target ? { context_uri: target.contextUri } : { uris: target.uris }),
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start playback.')
    }
  }, [])

  const value = useMemo<SpotifyCtx>(
    () => ({
      configured,
      connected,
      ready,
      error,
      paused,
      track,
      position,
      duration,
      connect,
      disconnect,
      completeLogin,
      toggle: () => {
        activate()
        void playerRef.current?.togglePlay()
      },
      next: () => void playerRef.current?.nextTrack(),
      previous: () => void playerRef.current?.previousTrack(),
      seek: (ms) => void playerRef.current?.seek(ms),
      play,
    }),
    [configured, connected, ready, error, paused, track, position, duration, connect, disconnect, completeLogin, play],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}