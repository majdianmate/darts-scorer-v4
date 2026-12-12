import { settingsSources, type NewMatchSettings } from '../lib/new-match-state'
import { GROUP_ORDER, type MatchPhase } from '../settings/define'
import { SectionHead } from './section-head'
import { SettingRow } from './setting-controls'

interface Props {
  settings: NewMatchSettings
  onChange: (s: NewMatchSettings) => void
  /** A csapatok nevei (a "Pick" kezdő választásához). */
  teamNames?: string[]
  /** Hol tart a meccs: új meccs űrlapja (alap), futó meccs kör nélkül, futó meccs körökkel. A zárolást a regiszter (`edit`) dönti el. */
  phase?: MatchPhase
}

/**
 * A meccs beállításainak lapja: MINDEN sor a regiszterekből jön (a mód választása, a mód szabályai, a meccs szerkezete, a segítők).
 * Új beállításhoz, új vezérlőhöz vagy új módhoz itt nem kell hozzányúlni; a sorrendet a csoport (`group`) adja.
 */
export function GameSettings({ settings, onChange, teamNames = ['Team 1', 'Team 2'], phase = 'create' }: Props) {
  const sources = settingsSources(settings)

  return (
    <section className="mt-box bg-card">
      <SectionHead n="01" title="Game" filled />
      <div className="px-5">
        {GROUP_ORDER.flatMap((group) =>
          sources.flatMap((src) =>
            src.view.keysOfGroup(group).map((key) => {
              const def = src.view.defs[key]
              if (!def) return null
              return (
                <SettingRow
                  key={`${group}-${key}`}
                  def={def}
                  values={src.values}
                  ctx={{ values: src.values, teamNames }}
                  value={src.values[key]}
                  onChange={(v) => onChange(src.apply(key, v))}
                  locked={src.view.isLocked(key, phase)}
                  lockReason={src.view.lockReason(key)}
                />
              )
            }),
          ),
        )}
      </div>
    </section>
  )
}