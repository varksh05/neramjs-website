/**
 * Runs every ```js block in content/docs against neramjs, turning each `// → value` comment into an
 * assertion, so the docs cannot drift from the library.
 *
 *   npm run check:examples                       (the published npm packages in package.json)
 *   NERAM_DIR=../neram npm run check:examples    (a local checkout's builds, before a release)
 *
 * Blocks that import @neramjs/recur, @neramjs/cron or @neramjs/slots run against that package. A block whose
 * package isn't installed (or built, with NERAM_DIR) is skipped and counted.
 */
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { neramEntries, PACKAGES } from './neram-entry.mjs'

const root = resolve(import.meta.dirname, '..')
const neram = neramEntries()
const href = (file) => pathToFileURL(file).href
const docsDir = join(root, 'content', 'docs')
/** Package name → its entry, or null when it isn't available. */
const packages = Object.fromEntries(Object.entries(PACKAGES).map(([k, name]) => [name, neram[k]]))

const files = readdirSync(docsDir, { recursive: true }).filter((f) => String(f).endsWith('.mdx'))
const ARROW = ' // → '

function toModule(code, file, startLine) {
  const out = []
  const wrap = (expr, expected, n) =>
    `__check(() => (${expr.trim().replace(/;$/, '')}), ${expected}, ${JSON.stringify(`${file}:${n}`)}, ${JSON.stringify(expr.trim())})`
  code.split('\n').forEach((line, i) => {
    const n = startLine + i
    const trimmed = line.trim()
    if (trimmed.startsWith('// → ')) {
      for (let j = out.length - 1; j >= 0; j--) {
        if (out[j].trim() && !out[j].trim().startsWith('//')) {
          out[j] = wrap(out[j], trimmed.slice(5), n)
          break
        }
      }
      out.push('')
      return
    }
    const at = line.indexOf(ARROW)
    if (at >= 0 && !trimmed.startsWith('//')) return out.push(wrap(line.slice(0, at), line.slice(at + ARROW.length), n))
    out.push(line)
  })
  return out
    .join('\n')
    .replace(/from '(@neramjs\/[a-z]+)'/g, (_, name) => `from '${href(packages[name])}'`)
    .replace(/from 'neramjs'/g, `from '${href(neram.index)}'`)
}

let checks = 0
let failures = 0
globalThis.__check = (fn, expected, where, src) => {
  checks++
  try {
    assert.deepStrictEqual(JSON.parse(JSON.stringify(fn())), expected)
  } catch (e) {
    failures++
    console.error(`✖ ${where}: \`${src}\`\n  ${String(e.message).split('\n').slice(0, 8).join('\n  ')}\n`)
  }
}

const tmp = mkdtempSync(join(tmpdir(), 'neram-web-examples-'))
let blocks = 0
const skipped = {}
try {
  for (const f of files) {
    const text = readFileSync(join(docsDir, f), 'utf8')
    for (const m of text.matchAll(/```js\n([\s\S]*?)```/g)) {
      const line = text.slice(0, m.index).split('\n').length + 1
      const absent = Object.keys(packages).find((name) => !packages[name] && m[1].includes(`from '${name}'`))
      if (absent) {
        skipped[absent] = (skipped[absent] ?? 0) + 1
        continue
      }
      const file = join(tmp, `b${blocks++}.mjs`)
      writeFileSync(file, toModule(m[1], relative(root, join(docsDir, f)), line))
      try {
        await import(pathToFileURL(file).href)
      } catch (e) {
        failures++
        console.error(`✖ ${f}:${line}: block threw ${e.message}\n`)
      }
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}

console.log(`${blocks} blocks, ${checks} checks, ${failures} failures (${neram.source})`)
for (const [name, n] of Object.entries(skipped)) console.log(`${n} ${name} blocks skipped: not installed`)
process.exit(failures ? 1 : 0)
