import type { Champion } from '../types/duo'

const STORAGE_KEY = 'lol-duos:champions'
const DEFAULT_LOCALE = 'es_ES'

type ChampionCache = {
  version: string
  locale: string
  champions: Champion[]
}

function isChampion(value: unknown): value is Champion {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.imageUrl === 'string'
  )
}

function isChampionCache(value: unknown): value is ChampionCache {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.version === 'string' &&
    typeof v.locale === 'string' &&
    Array.isArray(v.champions) &&
    v.champions.every(isChampion)
  )
}

function cacheRead(): ChampionCache | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    return isChampionCache(parsed) ? parsed : null
  } catch {
    return null
  }
}

function cacheWrite(cache: ChampionCache): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cache))
}

async function fetchLatestVersion(): Promise<string> {
  const res = await fetch('https://ddragon.leagueoflegends.com/api/versions.json')
  if (!res.ok) throw new Error('No se pudo cargar la versión de Data Dragon')

  const versions: unknown = await res.json()
  if (!Array.isArray(versions) || typeof versions[0] !== 'string') {
    throw new Error('Respuesta inválida al cargar versiones')
  }

  // primera entrada suele ser la más reciente
  return versions[0]
}

type ChampionJson = {
  data: Record<
    string,
    {
      id: string
      key: string
      name: string
      image: { full: string }
    }
  >
}

function toChampion(
  champKey: string,
  champ: ChampionJson['data'][string],
  version: string,
): Champion {
  // Queremos el icono (no splashart). `image.full` corresponde al archivo en /img/champion/{image.full}
  const imageUrl = `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${champ.image.full}`
  return {
    id: champKey,
    name: champ.name,
    imageUrl,
  }
}

export async function loadChampions(locale = DEFAULT_LOCALE): Promise<Champion[]> {
  const cached = cacheRead()
  if (cached && cached.locale === locale) {
    return cached.champions
  }

  const version = await fetchLatestVersion()

  const url = `https://ddragon.leagueoflegends.com/cdn/${version}/data/${locale}/champion.json`
  const res = await fetch(url)
  if (!res.ok) throw new Error('No se pudo cargar la lista de campeones')

  const payload: unknown = await res.json()
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('data' in payload) ||
    typeof (payload as Record<string, unknown>).data !== 'object'
  ) {
    throw new Error('Respuesta inválida al cargar campeones')
  }

  const json = payload as ChampionJson
  const champions = Object.entries(json.data)
    .map(([champKey, champ]) => toChampion(champKey, champ, version))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))

  cacheWrite({
    version,
    locale,
    champions,
  })

  return champions
}

