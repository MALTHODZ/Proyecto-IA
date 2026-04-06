import type {
  CreateItemRequest,
  CreateItemResponse,
  DeleteItemResponse,
  GetItemResponse,
  GetItemsResponse,
  Item,
  UpdateItemRequest,
  UpdateItemResponse,
} from '../../types/index'

const STORAGE_KEY = 'proyecto-ia:items'
const DEFAULT_DELAY_MS = 120

type StoredItems = Item[]

function isItem(value: unknown): value is Item {
  if (typeof value !== 'object' || value === null) return false

  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'number' &&
    typeof v.name === 'string' &&
    typeof v.completed === 'boolean' &&
    typeof v.createdAt === 'string'
  )
}

function isStoredItems(value: unknown): value is StoredItems {
  return Array.isArray(value) && value.every(isItem)
}

function readStoredItems(): StoredItems {
  // No accedemos a localStorage en el import (solo dentro de funciones).
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []

  try {
    const parsed: unknown = JSON.parse(raw) as unknown
    return isStoredItems(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeStoredItems(items: StoredItems): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

function nextId(items: StoredItems): number {
  if (items.length === 0) return 1
  return Math.max(...items.map((i) => i.id)) + 1
}

async function withDelay<T>(fn: () => T, delayMs = DEFAULT_DELAY_MS): Promise<T> {
  await new Promise((r) => setTimeout(r, delayMs))
  return fn()
}

export function clearItems(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function seedItems(items: Item[]): void {
  writeStoredItems(items)
}

export async function getItems(): Promise<GetItemsResponse> {
  return withDelay(() => {
    const items = readStoredItems()
    return { items }
  })
}

export async function getItem(id: number): Promise<GetItemResponse> {
  return withDelay(() => {
    const items = readStoredItems()
    const item = items.find((i) => i.id === id)
    if (!item) throw new Error(`Item not found: ${id}`)
    return { item }
  })
}

export async function createItem(
  request: CreateItemRequest,
): Promise<CreateItemResponse> {
  return withDelay(() => {
    const items = readStoredItems()

    const now = new Date().toISOString()
    const newItem: Item = {
      id: nextId(items),
      name: request.name,
      completed: request.completed,
      createdAt: now,
    }

    const nextItems = [...items, newItem]
    writeStoredItems(nextItems)

    return {
      item: newItem,
      message: 'Item created successfully',
    }
  })
}

export async function updateItem(
  id: number,
  request: UpdateItemRequest,
): Promise<UpdateItemResponse> {
  return withDelay(() => {
    const items = readStoredItems()
    const idx = items.findIndex((i) => i.id === id)
    if (idx === -1) throw new Error(`Item not found: ${id}`)

    const updated: Item = {
      ...items[idx],
      name: request.name,
      completed: request.completed,
      // createdAt se mantiene (como no viene en el request).
    }

    const nextItems = [...items]
    nextItems[idx] = updated
    writeStoredItems(nextItems)

    return {
      item: updated,
      message: 'Item updated successfully',
    }
  })
}

export async function deleteItem(id: number): Promise<DeleteItemResponse> {
  return withDelay(() => {
    const items = readStoredItems()
    const nextItems = items.filter((i) => i.id !== id)
    if (nextItems.length === items.length) {
      throw new Error(`Item not found: ${id}`)
    }

    writeStoredItems(nextItems)
    return { message: 'Item deleted successfully' }
  })
}

