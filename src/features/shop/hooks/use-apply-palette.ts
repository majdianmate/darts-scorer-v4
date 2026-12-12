import { useEffect } from 'react'
import { applyPalette } from '../lib/themes'
import { useInventory } from './use-inventory'

/** A felvett téma ráteszi a színeket az appra (felvételkor / levételkor azonnal vált). A bejelentkezett felületen egyszer kell használni. */
export function useApplyPalette(): void {
  const { data } = useInventory()
  const theme = data?.equipped.theme
  useEffect(() => {
    if (data) applyPalette(theme ?? null)
  }, [data, theme])
}
