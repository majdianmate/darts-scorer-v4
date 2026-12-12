import { z } from 'zod'

/**
 * Egy játékmód beállításainak "gyára". Minden mód (X01, ...) egy `defineSettings({...})` hívás:
 * a beállítás-leírásokból (kulcs, felirat, séma, alapérték, vezérlő, szerkeszthetőség) jön minden más:
 * típus, alapértékek, zod-mezők (létrehozás / módosítás), hibatűrő beolvasás, zárolás.
 */

/** Meccs közben: `always` = mindig módosítható · `beforeStart` = az első kör előtt · `never` = csak létrehozáskor. */
export type SettingEdit = 'always' | 'beforeStart' | 'never'

/**
 * Hol jelenik meg a beállítások lapján (felülről lefelé, ebben a sorrendben):
 * `mode` = a játékmód választása · `rules` = a mód szabályai · `match` = a meccs szerkezete (formátum, legek, szett, kezdő) ·
 * `assist` = a segítők (kérdezés, animáció) a lap alján.
 */
export type SettingGroup = 'mode' | 'rules' | 'match' | 'assist'
export const GROUP_ORDER: readonly SettingGroup[] = ['mode', 'rules', 'match', 'assist']

export interface Option<V> { value: V; label: string; /** Hamarosan: látszik, de még nem választható. */ soon?: boolean }

/**
 * A beállítás vezérlője a felületen:
 *  - `segmented`: gombsor (tabok), egy érték választható
 *  - `switch`: be / ki kapcsoló
 *  - `stepper`: léptető (− / +)
 *  - `optionalStepper`: kapcsoló + léptető; kikapcsolva az érték `null` (pl. szett: nincs, vagy "first to N")
 */
export type Control<V> =
  | { kind: 'segmented'; options: Option<V>[]; small?: boolean }
  | { kind: 'switch' }
  | { kind: 'stepper'; min: number; max: number; step?: number }
  | { kind: 'optionalStepper'; min: number; max: number; initial: number; prefix?: string; unit?: string }

/** Amit a vezérlő a felülettől kaphat: az ugyanabba a regiszterbe tartozó többi érték és a csapatok nevei. */
export interface ControlCtx { values: Record<string, unknown>; teamNames: string[] }

/** Állandó leírás, vagy a környezetből számolt (pl. a léptető lépése a formátumtól függ). */
export type ControlSpec<V> = Control<V> | ((ctx: ControlCtx) => Control<V>)

export interface SettingDef<S extends z.ZodType = z.ZodType> {
  label: string
  hint?: string
  group: SettingGroup
  edit: SettingEdit
  schema: S
  default: z.output<S>
  control: ControlSpec<z.output<S>>
  /** Csak ha igaz, jelenik meg a sor (az ugyanabba a regiszterbe tartozó értékek alapján). */
  visible?: (values: Record<string, unknown>) => boolean
}

export const resolveControl = <V>(spec: ControlSpec<V>, ctx: ControlCtx): Control<V> => (typeof spec === 'function' ? spec(ctx) : spec)

/** Típusőrző segéd: a séma szerint ellenőrzi az alapértéket és a vezérlőt. */
export const setting = <S extends z.ZodType>(def: SettingDef<S>): SettingDef<S> => def

/** Hol tart a meccs: `create` = az új meccs űrlapja · `idle` = futó meccs, még nincs kör · `started` = futó meccs, volt már kör. */
export type MatchPhase = 'create' | 'idle' | 'started'

export type SettingDefs = Record<string, SettingDef>

/** A leírásokból származtatott beállítás-objektum típusa (kulcs → érték). */
export type ConfigOf<D extends SettingDefs> = { [K in keyof D & string]: z.output<D[K]['schema']> }

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

export interface DefineOptions<C> {
  /** Egymástól függő értékek összehangolása módosítás után (pl. "best of" mellett a legek száma páratlan). */
  normalize?: (values: C) => C
}

export function defineSettings<const D extends SettingDefs>(defs: D, options: DefineOptions<ConfigOf<D>> = {}) {
  type Key = keyof D & string
  type Config = ConfigOf<D>

  const keys = Object.keys(defs) as Key[]

  const defaults = Object.fromEntries(keys.map((k) => [k, defs[k]!.default])) as Config

  /** Új meccsnél: a hiányzó érték az alapérték. */
  const createShape = Object.fromEntries(
    keys.map((k) => [k, (defs[k]!.schema as z.ZodType).default(defs[k]!.default as never)]),
  ) as { [K in Key]: z.ZodDefault<D[K]['schema']> }

  /** Módosításnál: a hiányzó érték nem változik. */
  const updateShape = Object.fromEntries(
    keys.map((k) => [k, (defs[k]!.schema as z.ZodType).optional()]),
  ) as { [K in Key]: z.ZodOptional<D[K]['schema']> }

  /** A tárolt JSON-ból a beállítások; a hiányzó vagy hibás mezőre alapértékkel (régi meccsek is megnyílnak). */
  function parse(raw: unknown): Config {
    const o = isRecord(raw) ? raw : {}
    const out: Record<string, unknown> = {}
    for (const k of keys) {
      const r = (defs[k]!.schema as z.ZodType).safeParse(o[k])
      out[k] = r.success ? r.data : defs[k]!.default
    }
    return out as Config
  }

  /** Egy nagyobb objektumból (pl. a form állapotból) csak ennek a módnak a beállításait veszi ki. */
  const pick = (src: Config): Config => Object.fromEntries(keys.map((k) => [k, src[k]])) as Config

  const isLockedIn = (key: Key, phase: MatchPhase) => {
    if (phase === 'create') return false
    const edit = defs[key]!.edit
    return edit === 'never' || (edit === 'beforeStart' && phase === 'started')
  }

  /** Az éppen módosítani akart, de már zárolt beállítások (üres = rendben). `started`: volt-e már kör. */
  const lockedKeys = (current: Config, patch: Partial<Config>, started: boolean): Key[] =>
    keys.filter((k) => {
      const next = patch[k]
      return next !== undefined && next !== current[k] && isLockedIn(k, started ? 'started' : 'idle')
    })

  /** Egy érték módosítása: az új értékek a függőségek összehangolásával. */
  const set = (values: Config, key: Key, value: unknown): Config => {
    const next = { ...values, [key]: value } as Config
    return options.normalize ? options.normalize(next) : next
  }

  /** A tárolt JSON a módosítással; az ismeretlen (pl. újabb / régi) mezők megmaradnak. */
  function withPatch(raw: unknown, patch: Partial<Config>): Record<string, unknown> {
    const out: Record<string, unknown> = isRecord(raw) ? { ...raw } : {}
    for (const k of keys) if (patch[k] !== undefined) out[k] = patch[k]
    return out
  }

  return {
    defs,
    keys,
    defaults,
    createShape,
    updateShape,
    parse,
    pick,
    set,
    lockedKeys,
    withPatch,
    /** A felületen: zárolt-e most a beállítás. Létrehozáskor semmi sem zárolt. */
    isLocked: isLockedIn,
    /** A zárolás oka a felületen. */
    lockReason: (key: Key) => (defs[key]!.edit === 'never' ? "Can't be changed during the match" : 'Locked after the first visit'),
    keysOfGroup: (group: SettingGroup) => keys.filter((k) => defs[k]!.group === group),
  }
}

export type SettingsKit<D extends SettingDefs> = ReturnType<typeof defineSettings<D>>

/**
 * Egy regiszter szűk típusok nélkül, a felülethez: a sorok kulcs szerint (string) épülnek, a regiszter tetszőleges lehet.
 * A típusbiztonságot a regiszter adja (a `defs` és az értékek ugyanabból a leírásból jönnek).
 */
export interface SettingsView {
  defs: Record<string, SettingDef>
  keysOfGroup(group: SettingGroup): string[]
  isLocked(key: string, phase: MatchPhase): boolean
  lockReason(key: string): string
  set(values: Record<string, unknown>, key: string, value: unknown): Record<string, unknown>
}

export const viewOf = (kit: object): SettingsView => kit as unknown as SettingsView