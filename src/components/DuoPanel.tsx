import type { Champion, DuoLabel } from '../types/duo'
import ChampionComboBox from './ChampionComboBox'

type Props = {
  title: string
  champions: Champion[]
  champion1Id: string | null
  champion2Id: string | null
  labels: DuoLabel[]
  onChangeChampion1Id: (id: string) => void
  onChangeChampion2Id: (id: string) => void
  onToggleLabel: (label: DuoLabel) => void
}

const ALL_LABELS: DuoLabel[] = ['peel', 'engage', 'poke']

function labelToText(label: DuoLabel): string {
  switch (label) {
    case 'peel':
      return 'Peel'
    case 'engage':
      return 'Engage'
    case 'poke':
      return 'Poke'
  }
}

export default function DuoPanel({
  title,
  champions,
  champion1Id,
  champion2Id,
  labels,
  onChangeChampion1Id,
  onChangeChampion2Id,
  onToggleLabel,
}: Props) {
  return (
    <section className="relative rounded-xl border border-hextech-dark/40 bg-surface-panel/80 p-5 shadow-2xl backdrop-blur-md overflow-hidden group transition-all duration-300 hover:border-hextech-light/60">
      {/* Hextech corner accents */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-hextech-light/40 pointer-events-none transition-all duration-300 group-hover:border-hextech-light" />
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-hextech-light/40 pointer-events-none transition-all duration-300 group-hover:border-hextech-light" />
      
      <h2 className="mb-5 text-xl font-bold tracking-wider text-hextech-light uppercase flex items-center gap-2">
        <span className="w-2 h-2 rounded bg-hextech-light shadow-[0_0_8px_rgba(200,170,110,0.8)]" />
        {title}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <ChampionComboBox
          champions={champions}
          value={champion1Id}
          placeholder="Selecciona campeón 1"
          onChange={onChangeChampion1Id}
        />
        <ChampionComboBox
          champions={champions}
          value={champion2Id}
          placeholder="Selecciona campeón 2"
          onChange={onChangeChampion2Id}
        />
      </div>

      <div className="mt-6">
        <div className="mb-3 text-sm font-semibold tracking-widest text-slate-400 uppercase">Estilo de Combate</div>
        <div className="flex flex-wrap gap-3">
          {ALL_LABELS.map((label) => {
            const active = labels.includes(label)
            return (
              <button
                key={label}
                type="button"
                onClick={() => onToggleLabel(label)}
                className={[
                  'rounded-md border px-4 py-1.5 text-sm font-semibold transition-all duration-300 uppercase tracking-widest',
                  active
                    ? 'border-hextech-light bg-hextech-light/20 text-hextech-light shadow-[0_0_15px_rgba(200,170,110,0.3)]'
                    : 'border-slate-700/60 bg-surface-base/50 text-slate-400 hover:bg-slate-800 hover:text-slate-300',
                ].join(' ')}
              >
                {labelToText(label)}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-hextech-dark/30">
        <div className="text-xs font-semibold tracking-widest text-slate-500 uppercase">Estado del Duo</div>
        <div className="mt-2 flex items-center gap-3">
          {champion1Id && champion2Id ? (
            <>
              <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse" />
              <span className="text-sm font-medium text-slate-200">Duo Listo para la Batalla</span>
            </>
          ) : (
            <>
              <div className="w-2 h-2 rounded-full bg-slate-600" />
              <span className="text-sm font-medium text-slate-500">Esperando selecciones...</span>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
