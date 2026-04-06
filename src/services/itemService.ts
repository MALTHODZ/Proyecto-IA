import type {
  CreateItemRequest,
  CreateItemResponse,
  DeleteItemResponse,
  GetItemResponse,
  GetItemsResponse,
  Item,
  UpdateItemRequest,
  UpdateItemResponse,
} from '../types/index'

import {
  createItem,
  deleteItem,
  getItem,
  getItems,
  updateItem,
} from '../backend/local/itemsLocal'

export type { Item }

export type {
  CreateItemRequest,
  CreateItemResponse,
  DeleteItemResponse,
  GetItemResponse,
  GetItemsResponse,
  UpdateItemRequest,
  UpdateItemResponse,
}

export async function fetchItems(): Promise<GetItemsResponse> {
  return getItems()
}

export async function fetchItem(id: number): Promise<GetItemResponse> {
  return getItem(id)
}

export async function addItem(
  request: CreateItemRequest,
): Promise<CreateItemResponse> {
  return createItem(request)
}

export async function updateExistingItem(
  id: number,
  request: UpdateItemRequest,
): Promise<UpdateItemResponse> {
  return updateItem(id, request)
}

export async function removeItem(id: number): Promise<DeleteItemResponse> {
  return deleteItem(id)
}

