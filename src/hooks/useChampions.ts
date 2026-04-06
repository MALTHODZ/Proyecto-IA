import { useEffect, useState } from 'react'

import type { Champion } from '../types/duo'
import { loadChampions } from '../services/championService'

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message
  return 'Ocurrió un error inesperado'
}

export function useChampions(locale = 'es_ES'): {
  champions: Champion[]
  loading: boolean
  error: string | null
} {
  const [champions, setChampions] = useState<Champion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function run(): Promise<void> {
      setLoading(true)
      setError(null)

      try {
        const res = await loadChampions(locale)
        if (cancelled) return
        setChampions(res)
      } catch (err: unknown) {
        if (cancelled) return
        setError(getErrorMessage(err))
      } finally {
        if (cancelled) return
        setLoading(false)
      }
    }

    void run()

    return () => {
      cancelled = true
    }
  }, [locale])

  return { champions, loading, error }
}

