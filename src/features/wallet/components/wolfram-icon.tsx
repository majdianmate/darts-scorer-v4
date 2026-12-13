import { useId } from 'react'

/**
 * A Wolfram ikonja: arany hatszögű érme, benne egy vastag W (a W a wolframium / tungsten jele).
 * A W vonalból van rajzolva, nem betűből, így betűtípustól függetlenül mindig ugyanúgy néz ki; a méretet a `className` adja (pl. `size-5`).
 */
export function WolframIcon({ className, title }: { className?: string; title?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 24 24" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} fill="none">
      <defs>
        <linearGradient id={`${id}-g`} x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FDE68A" />
          <stop offset="0.5" stopColor="#FBBF24" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <path d="M12 1.6 20.9 6.8v10.4L12 22.4 3.1 17.2V6.8L12 1.6Z" fill={`url(#${id}-g)`} stroke="#0B1220" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 4.4 18.5 8.2v7.6L12 19.6 5.5 15.8V8.2L12 4.4Z" stroke="#0B1220" strokeOpacity="0.35" strokeWidth="0.9" strokeLinejoin="round" />
      <path d="M5.9 8.6 11.2 5.5" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M7.4 8.6 9.6 15.4 12 10.9l2.4 4.5 2.2-6.8" stroke="#0B1220" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}