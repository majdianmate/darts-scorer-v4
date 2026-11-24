// Spotify belépés: Authorization Code + PKCE (böngészőből, Client Secret nélkül).
const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID as string | undefined
const STORE_KEY = 'spotify-auth'
const PENDING_KEY = 'spotify-pkce'
const SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'user-read-playback-state',
  'user-modify-playback-state',
  'playlist-read-private',
  'playlist-read-collaborative',
].join(' ')

interface Stored {
  accessToken: string
  refreshToken: string
  expiresAt: number
}

interface TokenResponse {
  access_token: string
  refresh_token?: string
  expires_in: number
}

export const spotifyConfigured = () => Boolean(CLIENT_ID)
const redirectUri = () => `${window.location.origin}/spotify/callback`

const read = (): Stored | null => {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    return raw ? (JSON.parse(raw) as Stored) : null
  } catch {
    return null
  }
}
const write = (s: Stored) => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s))
  } catch {
    /* nincs tároló */
  }
}

export const hasAuth = () => read() !== null
export const clearAuth = () => {
  try {
    localStorage.removeItem(STORE_KEY)
  } catch {
    /* nincs tároló */
  }
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
const randomString = (len: number) => Array.from(crypto.getRandomValues(new Uint8Array(len)), (b) => CHARS[b % CHARS.length]).join('')

const challengeOf = async (verifier: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

async function tokenRequest(body: Record<string, string>): Promise<TokenResponse> {
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  })
  if (!res.ok) throw new Error(`Spotify token error (${res.status})`)
  return (await res.json()) as TokenResponse
}

/** Átirányít a Spotify belépő oldalára. */
export async function startLogin() {
  if (!CLIENT_ID) throw new Error('VITE_SPOTIFY_CLIENT_ID is missing.')
  const verifier = randomString(96)
  const state = randomString(16)
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ verifier, state }))
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: redirectUri(),
    scope: SCOPES,
    code_challenge_method: 'S256',
    code_challenge: await challengeOf(verifier),
    state,
  })
  window.location.assign(`https://accounts.spotify.com/authorize?${params}`)
}

/** A visszairányítás után a kódot tokenre cseréli. */
export async function exchangeCode(code: string, state: string | undefined) {
  if (!CLIENT_ID) throw new Error('VITE_SPOTIFY_CLIENT_ID is missing.')
  const raw = sessionStorage.getItem(PENDING_KEY)
  sessionStorage.removeItem(PENDING_KEY)
  if (!raw) throw new Error('The login session expired. Try again.')
  const pending = JSON.parse(raw) as { verifier: string; state: string }
  if (!state || state !== pending.state) throw new Error('Login state mismatch. Try again.')
  const t = await tokenRequest({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri(),
    client_id: CLIENT_ID,
    code_verifier: pending.verifier,
  })
  write({ accessToken: t.access_token, refreshToken: t.refresh_token ?? '', expiresAt: Date.now() + t.expires_in * 1000 })
}

let refreshing: Promise<string | null> | null = null

/** Érvényes access token (lejárat előtt magától frissít). */
export async function getToken(): Promise<string | null> {
  const s = read()
  if (!s) return null
  if (s.expiresAt - 60_000 > Date.now()) return s.accessToken
  if (!s.refreshToken || !CLIENT_ID) {
    clearAuth()
    return null
  }
  const clientId = CLIENT_ID
  refreshing ??= (async () => {
    try {
      const t = await tokenRequest({ grant_type: 'refresh_token', refresh_token: s.refreshToken, client_id: clientId })
      write({
        accessToken: t.access_token,
        refreshToken: t.refresh_token ?? s.refreshToken,
        expiresAt: Date.now() + t.expires_in * 1000,
      })
      return t.access_token
    } catch {
      clearAuth()
      return null
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}