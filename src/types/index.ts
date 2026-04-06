// Tipos compartidos para el frontend (y/o backend local).
// Estos tipos están basados en el "spec first" que compartiste.

export interface Item {
  id: number
  name: string
  completed: boolean
  createdAt: string // ISO date
}

// ---------------------------
// /items (GET)
// ---------------------------
export type GetItemsResponse = {
  items: Item[]
}

// ---------------------------
// /items/:id (GET)
// ---------------------------
export type GetItemResponse = {
  item: Item
}

// ---------------------------
// /items (POST)
// ---------------------------
export type CreateItemRequest = {
  name: string
  completed: boolean
}

export type CreateItemResponse = {
  item: Item
  message: string
}

// ---------------------------
// /items/:id (PUT)
// ---------------------------
export type UpdateItemRequest = {
  name: string
  completed: boolean
}

export type UpdateItemResponse = {
  item: Item
  message: string
}

// ---------------------------
// /items/:id (DELETE)
// ---------------------------
export type DeleteItemResponse = {
  message: string
}

