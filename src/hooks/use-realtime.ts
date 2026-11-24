import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '#/lib/supabase'

export function useRealtime() {
  const qc = useQueryClient()

  useEffect(() => {
    const channel = supabase
      .channel('db-changes')
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
        console.log('[realtime] változás:', payload.table, payload.eventType)
        qc.invalidateQueries()
      })
      .subscribe((status) => console.log('[realtime] státusz:', status))

    return () => {
      supabase.removeChannel(channel)
    }
  }, [qc])
}