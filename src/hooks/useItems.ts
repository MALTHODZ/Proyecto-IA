import { useEffect, useState } from 'react'

import type { Item } from '../types/index'
import type {
  CreateItemResponse,
  DeleteItemResponse,
  UpdateItemRequest,
} from '../types/index'

import * as itemService from '../services/itemService'

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message
  return 'Ocurrió un error inesperado'
}

export function useItems(): {
  items: Item[]
  loading: boolean
  error: string | null
  addItem: (name: string) => Promise<void>
  toggleItem: (id: number) => Promise<void>
  deleteItem: (id: number) => Promise<void>
} {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadInitial(): Promise<void> {
      setLoading(true)
      setError(null)

      try {
        const res = await itemService.fetchItems()
        if (cancelled) return
        setItems(res.items)
      } catch (err: unknown) {
        if (cancelled) return
        setError(getErrorMessage(err))
      } finally {
        if (cancelled) return
        setLoading(false)
      }
    }

    void loadInitial()

    return () => {
      cancelled = true
    }
  }, [])

  async function addItem(name: string): Promise<void> {
    setError(null)
    const request = { name, completed: false }

    try {
      const res: CreateItemResponse = await itemService.addItem(request)
      setItems((prev) => [...prev, res.item])
    } catch (err: unknown) {
      setError(getErrorMessage(err))
    }
  }

  async function toggleItem(id: number): Promise<void> {
    setError(null)
    const existing = items.find((i) => i.id === id)
    if (!existing) {
      setError('Item no encontrado')
      return
    }

    const request: UpdateItemRequest = {
      name: existing.name,
      completed: !existing.completed,
    }

    try {
      const res = await itemService.updateExistingItem(id, request)
      setItems((prev) => prev.map((i) => (i.id === id ? res.item : i)))
    } catch (err: unknown) {
      setError(getErrorMessage(err))
    }
  }

  async function deleteItem(id: number): Promise<void> {
    setError(null)

    try {
      const res: DeleteItemResponse = await itemService.removeItem(id)
      if (res.message.length === 0) {
        // Placeholder: el spec requiere message string; el mensaje no se usa aquí.
      }
      setItems((prev) => prev.filter((i) => i.id !== id))
    } catch (err: unknown) {
      setError(getErrorMessage(err))
    }
  }

  return { items, loading, error, addItem, toggleItem, deleteItem }
}

