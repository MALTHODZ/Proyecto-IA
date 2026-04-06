import type { Item } from '../types/index'

type Props = {
  items: Item[]
  onDelete: (id: number) => void
  onToggle: (id: number) => void
}

export default function ItemList({ items, onDelete, onToggle }: Props) {
  return (
    <ul className="flex flex-col gap-2">
      {items.length === 0 ? (
        <li className="rounded-lg border border-zinc-200 bg-white/60 px-4 py-6 text-zinc-600">
          No hay items
        </li>
      ) : (
        items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white/60 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <input
                type="checkbox"
                checked={item.completed}
                onChange={() => onToggle(item.id)}
                aria-label={`Toggle completed for ${item.name}`}
                className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
              />
              <div className="min-w-0">
                <div
                  className={
                    item.completed
                      ? 'truncate font-medium text-zinc-500 line-through'
                      : 'truncate font-medium text-zinc-900'
                  }
                >
                  {item.name}
                </div>
                <div className="text-xs text-zinc-600">
                  {item.completed ? 'Completado' : 'Pendiente'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"
            >
              Eliminar
            </button>
          </li>
        ))
      )}
    </ul>
  )
}

