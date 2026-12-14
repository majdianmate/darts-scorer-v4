// Egy réteg átemelése a régi mappából az újba, az áthelyezett fájlokra mutató importok javításával.
// Használat (az új projekt gyökeréből):  node tools/port.mjs <branch-szám> [régi-mappa]
//   pl.:  node tools/port.mjs 02            (a régi mappa alapból ../darts-old)
// A régi mappát nem módosítja. Meglévő fájlt nem ír felül (kivéve ha --force).
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const force = process.argv.includes('--force')
const branch = (args[0] ?? '').padStart(2, '0')
const OLD = args[1] ?? '../darts-old'
if (!/^\d\d$/.test(branch)) {
  console.error('Használat: node tools/port.mjs <branch-szám> [régi-mappa]')
  process.exit(1)
}

const manifest = JSON.parse(readFileSync(new URL('./port-manifest.json', import.meta.url), 'utf8'))
const toNew = new Map(manifest.map((m) => [m.from, m.to]))
const branchOf = new Map(manifest.map((m) => [m.from, m.branch]))
const CODE = /\.(tsx?|css)$/
const SPEC = /((?:import|export)\s+(?:type\s+)?(?:[^'";]*?\sfrom\s+)?|import\(\s*)(['"])([^'"]+)\2/g

function resolveOld(fromFile, spec) {
  let base
  if (spec.startsWith('#/')) base = posix.join('src', spec.slice(2))
  else if (spec.startsWith('.')) base = posix.join(posix.dirname(fromFile), spec)
  else return null
  const tries = [base, base + '.ts', base + '.tsx', posix.join(base, 'index.ts'), posix.join(base, 'index.tsx')]
  for (const t of tries) if (toNew.has(t)) return t
  return null
}

const newSpec = (importerOld, importerNew, spec, targetOld) => {
  const targetNew = toNew.get(targetOld)
  const asDir =
    /index\.tsx?$/.test(targetOld) && !/index(\.tsx?)?$/.test(spec)
  let t = targetNew.replace(/\.(tsx?)$/, '')
  if (asDir) t = t.replace(/\/index$/, '')
  if (spec.startsWith('#/')) return '#/' + t.replace(/^src\//, '')
  if (importerOld === importerNew && targetOld === targetNew) return spec
  let rel = posix.relative(posix.dirname(importerNew), t)
  if (!rel.startsWith('.')) rel = './' + rel
  return rel
}

const report = { copied: 0, rewritten: 0, later: [], skipped: [] }
for (const m of manifest.filter((x) => x.branch === branch)) {
  const src = join(OLD, m.from)
  const dst = m.to
  if (!existsSync(src)) { report.skipped.push(`${m.from} (nincs a régi mappában)`); continue }
  if (existsSync(dst) && !force) { report.skipped.push(`${dst} (már létezik)`); continue }
  mkdirSync(dirname(dst), { recursive: true })
  if (!CODE.test(m.from)) { copyFileSync(src, dst); report.copied++; continue }
  let text = readFileSync(src, 'utf8')
  text = text.replace(SPEC, (all, pre, q, spec) => {
    const target = resolveOld(m.from, spec)
    if (!target) return all
    if (Number(branchOf.get(target)) > Number(branch))
      report.later.push(`${m.to}  →  ${toNew.get(target)} (${branchOf.get(target)}. branch)`)
    const ns = newSpec(m.from, m.to, spec, target)
    if (ns !== spec) report.rewritten++
    return `${pre}${q}${ns}${q}`
  })
  writeFileSync(dst, text)
  report.copied++
}
console.log(`Kész: ${report.copied} fájl átemelve, ${report.rewritten} import átírva.`)
if (report.skipped.length) console.log(`\nKihagyva (${report.skipped.length}):\n  ` + report.skipped.slice(0, 20).join('\n  '))
if (report.later.length)
  console.log(`\nFigyelem: ${report.later.length} import későbbi rétegre mutat:\n  ` + [...new Set(report.later)].join('\n  '))