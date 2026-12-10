/**
 * Every export of each package must be named in its docs: each name exported by a package's type declarations
 * (functions, classes, constants and types) has to appear in backticks somewhere in that package's docs folder.
 * Catches a new export that was never documented, and a renamed one.
 *
 *   npm run check:exports                       (the published packages)
 *   NERAM_DIR=../neram npm run check:exports    (a local checkout's builds)
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { neramEntries } from './neram-entry.mjs'

const root = resolve(import.meta.dirname, '..')
const neram = neramEntries()
const docs = (folder) => {
  const dir = join(root, 'content', 'docs', folder)
  return readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.mdx') && !f.endsWith('changelog.mdx'))
    .map((f) => readFileSync(join(dir, f), 'utf8')).join('\n')
}
const targets = [
  ['neramjs', neram.index, '(neramjs)'],
  ['@neramjs/recur', neram.recur, 'recur'],
  ['@neramjs/cron', neram.cron, 'cron'],
  ['@neramjs/slots', neram.slots, 'slots'],
  ['@neramjs/calendar', neram.calendar, 'calendar'],
  ['@neramjs/ical', neram.ical, 'ical'],
  ['@neramjs/natural', neram.natural, 'natural'],
]

/** Names exported by a .d.ts file and the files it re-exports from. */
function exported(file, seen = new Set()) {
  if (seen.has(file) || !existsSync(file)) return []
  seen.add(file)
  const text = readFileSync(file, 'utf8')
  const names = []
  for (const m of text.matchAll(/^export (?:declare )?(?:abstract )?(?:function|class|const|let|interface|type|enum|namespace) ([A-Za-z_$][\w$]*)/gm)) names.push(m[1])
  for (const m of text.matchAll(/^export (?:type )?\{([^}]+)\}/gm)) {
    for (const part of m[1].split(',')) {
      const name = part.trim().replace(/^type /, '').split(/\s+as\s+/).pop()
      if (name && name !== 'default') names.push(name)
    }
  }
  for (const m of text.matchAll(/^export (?:type )?\* from '([^']+)'/gm)) {
    names.push(...exported(join(dirname(file), m[1].replace(/\.(ts|js)$/, '') + '.d.ts'), seen))
  }
  return names
}

let missing = 0
for (const [name, entry, folder] of targets) {
  if (!entry) { console.log(`${name}: not installed, skipped`); continue }
  const names = [...new Set(exported(entry.replace(/\.js$/, '.d.ts')))]
  const text = docs(folder)
  const absent = names.filter((n) => !new RegExp('`[^`\\n]*\\b' + n.replace(/\$/g, '\\$') + '\\b[^`\\n]*`').test(text))
  console.log(`${name}: ${names.length} exports, ${absent.length ? `undocumented: ${absent.join(', ')}` : 'all documented'}`)
  missing += absent.length
}
process.exit(missing ? 1 : 0)
