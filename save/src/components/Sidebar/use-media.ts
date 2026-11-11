import { useEffect, useState } from 'react'

/** Igaz, ha a böngészőablak megfelel a médialekérdezésnek (pl. "(min-width: 1024px)"). */
export function useMedia(query: string, initial = true) {
  const [match, setMatch] = useState(() => (typeof window === 'undefined' ? initial : window.matchMedia(query).matches))
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}
