import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from 'react'
import '#/features/clubs/clubs.css'
import '../darts-pass.css'
import { passDef, type PassId } from '../lib/passes'
import { themeVars } from '../lib/theme'

const ThemeStyle = createContext<CSSProperties>({})

/** A felugró ablakok (portál) a body-ba kerülnek, ahová az oldal változói nem érnek el: ezzel kapják meg ugyanazt a témát. */
export const usePassThemeStyle = (): CSSProperties => useContext(ThemeStyle)

/** A pass gyökere: a téma CSS változóit beállítja a gyerekeknek (és a portálnak a contexten át). */
export function PassThemeProvider({ passId, className, style: extra, setEl, children }: { passId: PassId; className?: string; style?: CSSProperties; setEl?: (el: HTMLDivElement | null) => void; children: ReactNode }) {
  const style = useMemo(() => themeVars(passDef(passId).theme), [passId])
  return (
    <ThemeStyle.Provider value={style}>
      <div ref={setEl} className={className} style={{ ...style, ...extra }}>{children}</div>
    </ThemeStyle.Provider>
  )
}