import type {
  ComparisonId,
  ComparisonWinner,
  Duo,
  DuoComparison,
  DuoLabel,
} from '../types/duo'

const STORAGE_KEY = 'lol-duos:comparisons'

type RawUnknown = unknown

function isDuoLabel(value: RawUnknown): value is DuoLabel {
  return value === 'peel' || value === 'poke' || value === 'engage'
}

function isDuo(value: RawUnknown): value is Duo {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>

  return (
    typeof v.id === 'string' &&
    typeof v.champion1Id === 'string' &&
    typeof v.champion2Id === 'string' &&
    Array.isArray(v.labels) &&
    v.labels.every(isDuoLabel)
  )
}

function isWinner(value: RawUnknown): value is ComparisonWinner {
  return value === 'A' || value === 'B' || value === 'tie'
}

function isDuoComparison(value: RawUnknown): value is DuoComparison {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>

  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    isDuo(v.duoA) &&
    isDuo(v.duoB) &&
    isWinner(v.winner) &&
    (typeof v.notes === 'string' || v.notes === undefined) &&
    typeof v.createdAt === 'string' &&
    typeof v.updatedAt === 'string'
  )
}

function read(): DuoComparison[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    const items = parsed.filter(isDuoComparison)
    return items
  } catch {
    return []
  }
}

function write(comparisons: DuoComparison[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(comparisons))
}

export function loadComparisons(): DuoComparison[] {
  return read()
}

export function saveComparison(comparison: DuoComparison): void {
  const comparisons = read()
  const idx = comparisons.findIndex((c) => c.id === comparison.id)
  if (idx >= 0) {
    const next = [...comparisons]
    next[idx] = comparison
    write(next)
    return
  }

  write([comparison, ...comparisons])
}

export function deleteComparison(id: ComparisonId): void {
  const comparisons = read()
  write(comparisons.filter((c) => c.id !== id))
}

