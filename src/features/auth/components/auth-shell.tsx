import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { Moon, Sun } from 'lucide-react'
import { useThemeMode } from '#/hooks/use-theme-mode'
import { usePosterOverride, type Poster } from '../lib/poster-store'
import { Dartboard } from '../../../components/dartboard'
import '../styles/auth.css'

const POSTERS: Record<string, Poster> = {
  '/sign-in': {
    word: '180', headline: 'Game\non.',
    stickers: [{ text: 'Double out!', tone: 'orange', pos: 'tl' }, { text: 'No bust', tone: 'smoke', pos: 'br' }],
  },
  '/sign-up': {
    word: '501', headline: 'New\nplayer.',
    stickers: [{ text: 'First leg free', tone: 'turq', pos: 'tl' }, { text: 'Treble 20', tone: 'orange', pos: 'br' }],
  },
  '/forgot-password': {
    word: '?', headline: 'No\nbust.',
    stickers: [{ text: 'Happens to the best', tone: 'smoke', pos: 'tl' }],
  },
  '/reset-password': {
    word: '701', headline: 'Fresh\nflights.',
    stickers: [{ text: 'Lock it in', tone: 'turq', pos: 'br' }],
  },
  '/verify-email': {
    word: '@', headline: 'Almost\nthere.',
    stickers: [{ text: 'One click', tone: 'turq', pos: 'tl' }],
  },
  '/onboarding': {
    word: '1/4', headline: 'Warm\nup.',
    stickers: [{ text: 'Practice makes 180', tone: 'orange', pos: 'tl' }, { text: 'Nice arrows', tone: 'smoke', pos: 'br' }],
  },
}
const FALLBACK = POSTERS['/sign-in']

const MARQUEE = ['Game on', 'No bust', 'Bullseye', '180', 'Double out', 'Checkout']

function Wordmark() {
  return (
    <Link to="/" className="au-brand" aria-label="Darts Scorer">
      <span className="au-display au-brand-word">
        DAR
        {/* a "T" helyén egy nyíl */}
        <svg viewBox="0 0 20 26" width="18" height="24" aria-hidden className="mx-px mb-px">
          <rect x="0" y="0" width="20" height="6" fill="currentColor" />
          <rect x="7" y="6" width="6" height="11" fill="currentColor" />
          <path d="M7 17 L13 17 L10 25 Z" fill="var(--orange)" />
        </svg>
        S
      </span>
      <span className="au-display au-brand-tag">Scorer</span>
    </Link>
  )
}

/** A <html> "dark" osztályát figyeli, így a téma-váltás és az első betöltés is azonnal látszik. */
function useIsDark() {
  return useSyncExternalStore(
    (cb) => {
      const obs = new MutationObserver(cb)
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
      return () => obs.disconnect()
    },
    () => document.documentElement.classList.contains('dark'),
    () => false,
  )
}

function ThemeToggle() {
  const [mode, setMode] = useThemeMode()
  const dark = useIsDark()
  return (
    <button type="button" className="au-theme" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setMode(dark ? 'light' : 'dark')}>
      {dark ? <Sun className="size-[18px]" strokeWidth={2.5} /> : <Moon className="size-[18px]" strokeWidth={2.5} />}
      <span className="sr-only">{mode}</span>
    </button>
  )
}

function Marquee() {
  const items = [...MARQUEE, ...MARQUEE]
  return (
    <div className="au-marquee" aria-hidden>
      <div className="au-marquee-track">
        {[0, 1].map((k) => (
          <span key={k} className="inline-flex items-center">
            {items.map((t, i) => (
              <span key={`${k}-${i}`} className="inline-flex items-center">
                <span className="au-display au-marquee-item">{t}</span>
                <span className="au-marquee-dia" />
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Auth váz: felső sáv, bal oldalt plakát (tábla, matricák, futószalag), jobb oldalt az űrlap. */
export function AuthShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const override = usePosterOverride()
  const poster = override ?? POSTERS[pathname] ?? FALLBACK

  // A téma-osztályt az oldal betöltésekor is alkalmazzuk (az auth oldalak a Sidebar nélkül futnak)
  useEffect(() => {
    try {
      const m = localStorage.getItem('theme')
      const dark = m === 'dark' || ((m === null || m === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.classList.toggle('dark', dark)
    } catch { /* nincs localStorage */ }
  }, [])

  return (
    <div className="au-root">
      <header className="au-topbar">
        <Wordmark />
        <ThemeToggle />
      </header>

      <div className="au-split">
        <aside className="au-poster" aria-hidden>
          <div className="au-poster-word au-display">{poster.word}</div>
          <div className="au-poster-board-wrap">
            <div className="au-board">
              <Dartboard poster className="size-full" />
              {poster.stickers.map((s) => (
                <span key={s.text} className="au-sticker au-display" data-tone={s.tone} data-pos={s.pos}>
                  {s.text}
                </span>
              ))}
            </div>
          </div>
          <h2 className="au-poster-headline au-display">
            {poster.headline.split('\n').map((l, i) => (
              <span key={i} className="block">{l}</span>
            ))}
          </h2>
          <Marquee />
        </aside>

        <div className="au-formside">
          <main className="au-main">
            <div className="au-col">{children}</div>
          </main>
          <footer className="au-foot au-label">
            <span>© {new Date().getFullYear()} Darts</span>
            <span>
              <a href="/terms">Terms</a>
              <a href="/privacy">Privacy</a>
            </span>
          </footer>
        </div>
      </div>
    </div>
  )
}
