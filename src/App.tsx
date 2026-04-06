import { useEffect, useMemo, useState } from 'react'

import DuoPanel from './components/DuoPanel'
import { useChampions } from './hooks/useChampions'
import {
  deleteComparison,
  loadComparisons,
  saveComparison,
} from './services/comparisonStorage'
import type {
  ComparisonId,
  ComparisonWinner,
  DuoLabel,
  DuoComparison,
} from './types/duo'

type DuoDraft = {
  champion1Id: string | null
  champion2Id: string | null
  labels: DuoLabel[]
}

const STORAGE_VIEW_KEY = 'lol-duos:view'

function createId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : Math.random().toString(16).slice(2)
  return `${prefix}:${rand}`
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    })
  } catch {
    return iso
  }
}

function winnerLabel(winner: ComparisonWinner): string {
  switch (winner) {
    case 'A':
      return 'Victoria Alfa'
    case 'B':
      return 'Victoria Omega'
    case 'tie':
      return 'Empate Táctico'
  }
}

function winnerBadgeClasses(winner: ComparisonWinner): string {
  switch (winner) {
    case 'A':
      return 'border-brand-blue bg-brand-blue/10 text-brand-blue shadow-[0_0_10px_rgba(10,200,185,0.2)]'
    case 'B':
      return 'border-brand-purple bg-brand-purple/10 text-brand-purple shadow-[0_0_10px_rgba(178,51,255,0.2)]'
    case 'tie':
      return 'border-slate-500 bg-slate-800/80 text-slate-300'
  }
}

export default function App() {
  const { champions, loading, error } = useChampions('es_ES')

  const [view, setView] = useState<'comparar' | 'guardadas'>(() => {
    const raw = localStorage.getItem(STORAGE_VIEW_KEY)
    return raw === 'guardadas' ? 'guardadas' : 'comparar'
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_VIEW_KEY, view)
  }, [view])

  const [duoA, setDuoA] = useState<DuoDraft>({
    champion1Id: null,
    champion2Id: null,
    labels: [],
  })
  const [duoB, setDuoB] = useState<DuoDraft>({
    champion1Id: null,
    champion2Id: null,
    labels: [],
  })

  const [winner, setWinner] = useState<ComparisonWinner>('A')
  const [notes, setNotes] = useState('')
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<ComparisonId | null>(null)
  const [editingCreatedAt, setEditingCreatedAt] = useState<string | null>(null)

  const [comparisons, setComparisons] = useState<DuoComparison[]>([])

  useEffect(() => {
    setComparisons(loadComparisons())
  }, [])

  const championNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const c of champions) map.set(c.id, c.name)
    return map
  }, [champions])

  function toggleLabel(current: DuoLabel[], label: DuoLabel): DuoLabel[] {
    return current.includes(label)
      ? current.filter((l) => l !== label)
      : [...current, label]
  }

  function buildComparisonName(
    a1: string,
    a2: string,
    b1: string,
    b2: string,
  ): string {
    const A1 = championNameById.get(a1) ?? a1
    const A2 = championNameById.get(a2) ?? a2
    const B1 = championNameById.get(b1) ?? b1
    const B2 = championNameById.get(b2) ?? b2
    return `${A1} & ${A2}  VS  ${B1} & ${B2}`
  }

  function loadDraftFromComparison(c: DuoComparison): void {
    setDuoA({
      champion1Id: c.duoA.champion1Id,
      champion2Id: c.duoA.champion2Id,
      labels: c.duoA.labels,
    })
    setDuoB({
      champion1Id: c.duoB.champion1Id,
      champion2Id: c.duoB.champion2Id,
      labels: c.duoB.labels,
    })
    setWinner(c.winner)
    setNotes(c.notes ?? '')
    setSaveError(null)
    setEditingId(c.id)
    setEditingCreatedAt(c.createdAt)
    setView('comparar')
  }

  async function handleSave(): Promise<void> {
    setSaveError(null)

    if (!duoA.champion1Id || !duoA.champion2Id) {
      setSaveError('Selecciona los 2 campeones del Duo A.')
      return
    }
    if (!duoB.champion1Id || !duoB.champion2Id) {
      setSaveError('Selecciona los 2 campeones del Duo B.')
      return
    }

    setSaving(true)
    try {
      const now = new Date().toISOString()
      const id: ComparisonId = editingId ?? createId('cmp')

      const name = buildComparisonName(
        duoA.champion1Id,
        duoA.champion2Id,
        duoB.champion1Id,
        duoB.champion2Id,
      )

      const comparison: DuoComparison = {
        id,
        name,
        duoA: {
          id: createId('duoA'),
          champion1Id: duoA.champion1Id,
          champion2Id: duoA.champion2Id,
          labels: duoA.labels,
        },
        duoB: {
          id: createId('duoB'),
          champion1Id: duoB.champion1Id,
          champion2Id: duoB.champion2Id,
          labels: duoB.labels,
        },
        winner,
        notes: notes.trim().length > 0 ? notes.trim() : undefined,
        createdAt: editingCreatedAt ?? now,
        updatedAt: now,
      }

      saveComparison(comparison)
      setComparisons(loadComparisons())
      setView('guardadas')
    } finally {
      setSaving(false)
    }
  }

  function handleClear(): void {
    setDuoA({ champion1Id: null, champion2Id: null, labels: [] })
    setDuoB({ champion1Id: null, champion2Id: null, labels: [] })
    setWinner('A')
    setNotes('')
    setSaveError(null)
    setEditingId(null)
    setEditingCreatedAt(null)
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 rounded-xl border border-hextech-dark/40 bg-surface-panel/80 p-8 shadow-2xl backdrop-blur-md">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 rounded-full border-t-2 border-hextech-light animate-spin" />
            <div className="absolute inset-2 rounded-full border-b-2 border-brand-blue animate-spin animation-delay-200" />
          </div>
          <p className="text-xl font-bold tracking-widest text-hextech-light uppercase">Invocando Grieta...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center p-4">
        <div className="rounded-xl border border-red-900/50 bg-red-950/80 p-6 text-center text-red-200 shadow-2xl backdrop-blur-md max-w-lg">
          <h2 className="mb-2 text-xl font-bold uppercase tracking-widest text-red-400">Error de Conexión</h2>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col font-sans mb-12">
      <header className="sticky top-0 z-40 border-b border-hextech-dark/40 bg-surface-base/90 backdrop-blur-xl shadow-lg">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 p-4 sm:h-20 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-hextech-light/30 bg-hextech-dark/20 text-xl font-bold text-hextech-light shadow-[0_0_15px_rgba(200,170,110,0.15)]">
              VS
            </div>
            <h1 className="text-xl font-bold tracking-widest text-slate-100 uppercase sm:text-2xl">
              Análisis <span className="text-hextech-light font-light">Botlane</span>
            </h1>
          </div>
          <nav className="flex gap-2">
            <button
              type="button"
              onClick={() => setView('comparar')}
              className={[
                'rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all',
                view === 'comparar'
                  ? 'border-b-2 border-hextech-light bg-surface-panel text-hextech-light shadow-[inset_0_-2px_10px_rgba(200,170,110,0.1)]'
                  : 'text-slate-400 hover:bg-surface-panel hover:text-slate-200',
              ].join(' ')}
            >
              Laboratorio
            </button>
            <button
              type="button"
              onClick={() => setView('guardadas')}
              className={[
                'rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-widest transition-all',
                view === 'guardadas'
                  ? 'border-b-2 border-hextech-light bg-surface-panel text-hextech-light shadow-[inset_0_-2px_10px_rgba(200,170,110,0.1)]'
                  : 'text-slate-400 hover:bg-surface-panel hover:text-slate-200',
              ].join(' ')}
            >
              Archivos
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8">
        {view === 'comparar' ? (
          <div className="grid gap-8 lg:grid-cols-[1fr_300px_1fr]">
            <DuoPanel
              title="Equipo Alfa"
              champions={champions}
              champion1Id={duoA.champion1Id}
              champion2Id={duoA.champion2Id}
              labels={duoA.labels}
              onChangeChampion1Id={(id) =>
                setDuoA((d) => ({ ...d, champion1Id: id }))
              }
              onChangeChampion2Id={(id) =>
                setDuoA((d) => ({ ...d, champion2Id: id }))
              }
              onToggleLabel={(label) =>
                setDuoA((d) => ({ ...d, labels: toggleLabel(d.labels, label) }))
              }
            />

            <section className="relative flex flex-col items-center justify-center rounded-xl border border-hextech-dark/30 bg-surface-panel/50 p-6 shadow-2xl backdrop-blur-sm">
              <div className="absolute top-0 -translate-y-1/2 rounded-full border border-hextech-light/50 bg-surface-base px-6 py-2 shadow-[0_0_20px_rgba(200,170,110,0.2)]">
                <div className="text-xl font-black italic tracking-wider text-hextech-light">VERSUS</div>
              </div>

              <div className="mt-4 w-full">
                {saveError && (
                  <div className="mb-4 rounded border border-red-900/50 bg-red-900/20 px-3 py-2 text-center text-sm font-medium text-red-400">
                    {saveError}
                  </div>
                )}

                <div className="mb-6">
                  <div className="mb-3 text-center text-xs font-semibold tracking-widest text-slate-400 uppercase">
                    Predicción de Victoria
                  </div>

                  <div className="flex flex-col gap-2">
                    {(['A', 'B', 'tie'] as ComparisonWinner[]).map((w) => {
                      const selected = winner === w
                      return (
                        <label
                          key={w}
                          className={[
                            'flex cursor-pointer items-center justify-center rounded-lg border py-3 transition-all hover:-translate-y-0.5',
                            selected
                              ? w === 'A'
                                ? 'border-brand-blue bg-brand-blue/10 text-brand-blue shadow-[0_0_10px_rgba(10,200,185,0.2)]'
                                : w === 'B'
                                ? 'border-brand-purple bg-brand-purple/10 text-brand-purple shadow-[0_0_10px_rgba(178,51,255,0.2)]'
                                : 'border-slate-500 bg-slate-800 text-slate-200'
                              : 'border-slate-700 bg-surface-base/50 text-slate-400 hover:border-slate-500 hover:bg-slate-800',
                          ].join(' ')}
                        >
                          <input
                            type="radio"
                            name="winner"
                            className="sr-only"
                            checked={selected}
                            onChange={() => setWinner(w)}
                          />
                          <span className="text-sm font-bold uppercase tracking-widest">
                            {winnerLabel(w)}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>

                <div className="mb-6">
                  <label className="mb-2 block text-center text-xs font-semibold tracking-widest text-slate-400 uppercase">
                    Notas Estratégicas
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ej: Mucha presión a nivel 2..."
                    className="min-h-32 w-full resize-none rounded-lg border border-slate-700 bg-surface-base/80 p-3 text-sm text-slate-200 placeholder:text-slate-600 focus:border-hextech-light focus:outline-none focus:ring-1 focus:ring-hextech-light/50"
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => void handleSave()}
                    disabled={saving}
                    className="group relative overflow-hidden rounded-lg bg-hextech-light px-4 py-3 text-sm font-bold uppercase tracking-widest text-surface-raised transition-all hover:bg-yellow-500 disabled:opacity-50"
                  >
                    <div className="absolute inset-0 bg-white/20 translate-y-full transition-transform group-hover:translate-y-0" />
                    <span className="relative z-10">{saving ? 'Registrando...' : editingId ? 'Actualizar Análisis' : 'Registrar Análisis'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="rounded-lg border border-slate-700 bg-transparent px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
                  >
                    Reset Parametros
                  </button>
                </div>
              </div>
            </section>

            <DuoPanel
              title="Equipo Omega"
              champions={champions}
              champion1Id={duoB.champion1Id}
              champion2Id={duoB.champion2Id}
              labels={duoB.labels}
              onChangeChampion1Id={(id) =>
                setDuoB((d) => ({ ...d, champion1Id: id }))
              }
              onChangeChampion2Id={(id) =>
                setDuoB((d) => ({ ...d, champion2Id: id }))
              }
              onToggleLabel={(label) =>
                setDuoB((d) => ({ ...d, labels: toggleLabel(d.labels, label) }))
              }
            />
          </div>
        ) : (
          <div className="mx-auto max-w-4xl">
            {comparisons.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-700/50 bg-surface-panel p-16 text-center shadow-xl">
                <div className="mb-4 text-6xl opacity-20">🗄️</div>
                <h3 className="text-xl font-bold uppercase tracking-widest text-slate-300">Base de Datos Vacía</h3>
                <p className="mt-2 text-slate-500">Aún no hay análisis tácticos registrados en los archivos.</p>
              </div>
            ) : (
              <ul className="space-y-4">
                {comparisons.map((c) => {
                  const A1 = championNameById.get(c.duoA.champion1Id ?? '') ?? c.duoA.champion1Id
                  const A2 = championNameById.get(c.duoA.champion2Id ?? '') ?? c.duoA.champion2Id
                  const B1 = championNameById.get(c.duoB.champion1Id ?? '') ?? c.duoB.champion1Id
                  const B2 = championNameById.get(c.duoB.champion2Id ?? '') ?? c.duoB.champion2Id

                  const date = formatDate(c.updatedAt)

                  return (
                    <li
                      key={c.id}
                      className="group relative overflow-hidden rounded-xl border border-slate-700 bg-surface-panel/80 p-5 shadow-lg transition-all hover:border-hextech-light/50 hover:shadow-[0_0_20px_rgba(200,170,110,0.1)]"
                    >
                      <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-hextech-light to-hextech-dark opacity-50 transition-opacity group-hover:opacity-100" />
                      
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="flex-1 space-y-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-lg font-bold tracking-wide text-slate-100 flex items-center flex-wrap">
                              <span className={['flex items-center gap-1 transition-all', c.winner === 'A' ? 'text-brand-blue drop-shadow-[0_0_8px_rgba(10,200,185,0.6)]' : c.winner === 'B' ? 'opacity-40 grayscale' : ''].join(' ')}>
                                {c.winner === 'A' && <span className="text-xl">👑</span>}
                                {A1} <span className="text-slate-500 font-light">&amp;</span> {A2}
                              </span>
                              
                              <span className="mx-3 text-hextech-light italic opacity-50">vs</span>
                              
                              <span className={['flex items-center gap-1 transition-all', c.winner === 'B' ? 'text-brand-purple drop-shadow-[0_0_8px_rgba(178,51,255,0.6)]' : c.winner === 'A' ? 'opacity-40 grayscale' : ''].join(' ')}>
                                {c.winner === 'B' && <span className="text-xl">👑</span>}
                                {B1} <span className="text-slate-500 font-light">&amp;</span> {B2}
                              </span>
                            </h3>
                            <span
                              className={[
                                'ml-auto rounded px-2.5 py-0.5 text-xs font-bold uppercase tracking-widest border',
                                winnerBadgeClasses(c.winner),
                              ].join(' ')}
                            >
                              {winnerLabel(c.winner)}
                            </span>
                          </div>

                          <div className="text-xs font-medium tracking-widest text-slate-500 uppercase">
                            Registrado: {date}
                          </div>

                          {c.notes && (
                            <div className="rounded border border-slate-700/50 bg-surface-base/50 p-3 text-sm text-slate-300">
                              {c.notes}
                            </div>
                          )}
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => loadDraftFromComparison(c)}
                            className="rounded bg-slate-800 px-4 py-2 text-xs font-bold uppercase tracking-widest text-hextech-light transition-colors hover:bg-slate-700 hover:text-yellow-400"
                          >
                            Cargar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteComparison(c.id)
                              setComparisons(loadComparisons())
                            }}
                            className="rounded border border-red-900/50 bg-red-950/30 px-4 py-2 text-xs font-bold uppercase tracking-widest text-red-400 transition-colors hover:bg-red-900/40 hover:text-red-300"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
