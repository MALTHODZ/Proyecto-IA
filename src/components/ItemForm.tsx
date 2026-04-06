import { useId, useState } from 'react'
import type { FormEvent } from 'react'

type Props = {
  onAddItem: (name: string) => Promise<void>
}

export default function ItemForm({ onAddItem }: Props) {
  const id = useId()
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const trimmed = name.trim()
  const isValid = trimmed.length >= 3
  const canSubmit = isValid && !submitting

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!canSubmit) return

    setSubmitting(true)
    try {
      await onAddItem(trimmed)
      setName('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-zinc-700">
        Nuevo item
      </label>
      <div className="flex flex-col gap-2">
        <div className="flex gap-3">
          <input
            id={id}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre (mín. 3 caracteres)"
            className="w-full rounded-md border border-zinc-300 bg-white/70 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
            aria-invalid={!isValid && name.length > 0}
          />
          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-indigo-400"
          >
            {submitting ? 'Agregando...' : 'Agregar'}
          </button>
        </div>
        {!isValid && name.length > 0 ? (
          <p className="text-sm text-red-600">
            El nombre debe tener al menos 3 caracteres.
          </p>
        ) : null}
      </div>
    </form>
  )
}

