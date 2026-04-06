import { useEffect, useMemo, useState } from 'react'

import type { Champion } from '../types/duo'

type Props = {
  champions: Champion[]
  value: string | null
  placeholder: string
  onChange: (championId: string) => void
}

export default function ChampionComboBox({
  champions,
  value,
  placeholder,
  onChange,
}: Props) {
  const selected = useMemo(
    () => (value ? champions.find((c) => c.id === value) ?? null : null),
    [champions, value],
  )

  const [query, setQuery] = useState(selected?.name ?? '')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setQuery(selected?.name ?? '')
  }, [selected?.id])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return champions.slice(0, 20)
    return champions
      .filter((c) => c.name.toLowerCase().includes(q))
      .slice(0, 20)
  }, [champions, query])

  return (
    <div className="relative">
      <label className="mb-2 block text-xs font-semibold tracking-widest text-slate-400 uppercase">
        Buscar
      </label>

      <div className="flex items-center gap-3 rounded bg-surface-base/80 border border-slate-700/60 px-3 py-2.5 transition-colors focus-within:border-hextech-light focus-within:shadow-[0_0_10px_rgba(200,170,110,0.2)]">
        {selected ? (
          <div className="relative h-7 w-7 shrink-0 rounded overflow-hidden border border-hextech-dark/50">
            <img Object-fit="cover" className="h-full w-full" src={selected.imageUrl} alt={selected.name} />
          </div>
        ) : (
          <div className="h-7 w-7 shrink-0 rounded bg-slate-800/80 border border-slate-700/50" />
        )}
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm font-medium text-slate-200 placeholder:text-slate-600 focus-visible:outline-none"
        />
      </div>

      {open && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded border border-hextech-dark/60 bg-surface-panel shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          {filtered.length === 0 ? (
            <div className="px-4 py-3 text-sm text-slate-500 italic">
              Sin resultados de invocador.
            </div>
          ) : (
            <ul className="max-h-64 overflow-auto scrollbar-thin scrollbar-thumb-hextech-dark/50 scrollbar-track-transparent">
              {filtered.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      onChange(c.id)
                      setOpen(false)
                      setQuery(c.name)
                    }}
                    className="flex w-full items-center gap-3 border-l-2 border-transparent px-4 py-2.5 text-left text-sm transition-all hover:bg-slate-800/80 hover:border-hextech-light"
                  >
                    <div className="relative h-7 w-7 shrink-0 rounded overflow-hidden border border-hextech-dark/40">
                      <img src={c.imageUrl} alt={c.name} className="h-full w-full object-cover" />
                    </div>
                    <span className="truncate font-medium text-slate-300">{c.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
