import { GameSettings } from '../game-settings'
import { teamNamesOf, type Draft } from '../../lib/new-match-draft'

/** 2. lépés: a meccs beállításai (mód, szabályok, szerkezet) – minden sor a regiszterekből. */
export function SettingsStep({ draft, onChange }: { draft: Draft; onChange: (d: Draft) => void }) {
  return <GameSettings settings={draft.settings} onChange={(settings) => onChange({ ...draft, settings })} teamNames={teamNamesOf(draft)} />
}