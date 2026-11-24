import { useEffect, useRef, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useSpotify } from '#/features/spotify/components/spotify-provider'

export const Route = createFileRoute('/_authenticated/spotify/callback')({
  validateSearch: (s: Record<string, unknown>) => ({
    code: typeof s.code === 'string' ? s.code : undefined,
    state: typeof s.state === 'string' ? s.state : undefined,
    error: typeof s.error === 'string' ? s.error : undefined,
  }),
  component: SpotifyCallback,
})

function SpotifyCallback() {
  const { code, state, error } = Route.useSearch()
  const { completeLogin } = useSpotify()
  const navigate = useNavigate()
  const [failure, setFailure] = useState<string | null>(error ? 'Spotify login was cancelled.' : null)
  const done = useRef(false)

  useEffect(() => {
    if (done.current || error) return
    done.current = true
    if (!code) {
      setFailure('Missing authorization code.')
      return
    }
    completeLogin(code, state)
      .then(() => navigate({ to: '/', replace: true }))
      .catch((e: unknown) => setFailure(e instanceof Error ? e.message : 'Spotify login failed.'))
  }, [code, state, error, completeLogin, navigate])

  return (
    <div className="p-8">
      {failure ? (
        <>
          <p className="font-black text-destructive">{failure}</p>
          <button type="button" onClick={() => navigate({ to: '/', replace: true })} className="mt-4 border-[3px] border-foreground px-4 py-2 font-black uppercase">Back</button>
        </>
      ) : (
        <p className="font-bold text-muted-foreground">Connecting to Spotify…</p>
      )}
    </div>
  )
}