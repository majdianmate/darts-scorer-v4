import { useEffect, useState, type CSSProperties } from 'react'

/**
 * Egy képernyőt kitöltő oldal: az elem pontosan a látható terület aljáig ér, és az oldal nem görget.
 * A szülő (az elrendezés tartalom-burkolója) paddingjét kioltja negatív margóval, a magasság = ablak − a szülő teteje (ez a mobil felső sávot is levonja).
 * Amíg az oldal nyitva van, a dokumentum görgetése tiltott. Visszaadja a ref-et (callback) és a stílust az elemnek.
 */
export function useFillViewport(): { setEl: (el: HTMLElement | null) => void; style: CSSProperties } {
  const [el, setEl] = useState<HTMLElement | null>(null)
  const [box, setBox] = useState<{ height: number; mt: number; mb: number } | null>(null)

  useEffect(() => {
    const parent = el?.parentElement
    if (!el || !parent) return
    const calc = () => {
      const cs = getComputedStyle(parent)
      const top = parent.getBoundingClientRect().top + window.scrollY
      setBox({ height: Math.max(0, window.innerHeight - top), mt: -(parseFloat(cs.paddingTop) || 0), mb: -(parseFloat(cs.paddingBottom) || 0) })
    }
    calc()
    window.addEventListener('resize', calc)
    const ro = new ResizeObserver(calc)
    ro.observe(document.body)
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('resize', calc)
      ro.disconnect()
      html.style.overflow = prev
    }
  }, [el])

  return { setEl, style: box ? { height: box.height, marginTop: box.mt, marginBottom: box.mb } : { height: '100dvh' } }
}