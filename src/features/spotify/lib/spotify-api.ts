import { getToken } from './spotify-auth'

/** Spotify Web API hívás a belépett user tokenjével. 204 / üres válasz esetén null. */
export async function spotifyApi<T = unknown>(path: string, init: RequestInit = {}): Promise<T | null> {
  const token = await getToken()
  if (!token) throw new Error('Not connected to Spotify.')
  const res = await fetch(`https://api.spotify.com/v1${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...init.headers },
  })
  if (res.status === 204) return null
  const text = await res.text()
  if (!res.ok) {
    let msg = `Spotify error (${res.status})`
    try {
      const j = JSON.parse(text) as { error?: { message?: string } }
      if (j.error?.message) msg = j.error.message
    } catch {
      /* nem JSON */
    }
    throw new Error(msg)
  }
  return text ? (JSON.parse(text) as T) : null
}