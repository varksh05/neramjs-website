/**
 * Runs every ```js block in content/docs against neramjs, turning each `// → value` comment into an
 * assertion, so the docs cannot drift from the library.
 *
 *   npm run check:examples                       (the published npm packages in package.json)
 *   NERAM_DIR=../neram npm run check:examples    (a local checkout's builds, before a release)
 *
 * Blocks that import an @neramjs package (recur, cron, slots, calendar, ical, natural) run against that package. A block whose
 * package isn't installed (or built, with NERAM_DIR) is skipped and counted.
 *
 * A block with a title (```js title="server.js") is one file of a larger example. A titled block that starts with
 * an import begins an example; the titled blocks after it join it, and they run together, in order, as one module.
 * A block titled with a .cjs name (```js title="index.cjs") runs alone, as CommonJS. A block that imports another
 * package (express, drizzle-orm, …) is left to scripts/check-integrations, and counted here.
 */
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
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
  // An expression with await is checked with an async function, awaited where it stands.
  const wrap = (expr, expected, n) => {
    const e = expr.trim().replace(/;$/, '')
    const fn = /\bawait\b/.test(e) ? `await __check(async () => (${e})` : `__check(() => (${e})`
    return `${fn}, ${expected}, ${JSON.stringify(`${file}:${n}`)}, ${JSON.stringify(expr.trim())})`
  }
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

/** Compiles JSX (React's automatic runtime) or TypeScript (with legacy decorators, as NestJS uses) to JavaScript. */
async function compile(code, loader) {
  const { transform } = await import(createRequire(import.meta.url).resolve('esbuild'))
  const options = { loader, jsx: 'automatic', format: 'esm', tsconfigRaw: { compilerOptions: { experimentalDecorators: true } } }
  return (await transform(code, options)).code
}

let checks = 0
let failures = 0
const report = (e, where, src) => {
  failures++
  console.error(`✖ ${where}: \`${src}\`\n  ${String(e.message).split('\n').slice(0, 8).join('\n  ')}\n`)
}
// Compared through JSON, so dates and neramjs values match the ISO strings the docs show. JSON writes NaN and
// ±Infinity as null, which would let `// → null` pass for NaN, so those are kept as markers on both sides.
const keepNonFinite = (_, v) => (typeof v === 'number' && !Number.isFinite(v) ? { nonFinite: String(v) } : v)
const asJSON = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v, keepNonFinite)))
const compare = (value, expected) => assert.deepStrictEqual(asJSON(value), asJSON(expected))
globalThis.__check = (fn, expected, where, src) => {
  checks++
  try {
    const value = fn()
    if (value instanceof Promise) return value.then((v) => compare(v, expected)).catch((e) => report(e, where, src))
    compare(value, expected)
  } catch (e) {
    report(e, where, src)
  }
}

// INTEGRATIONS=1 (npm run check:integrations) runs only the blocks that import other packages, from inside
// scripts/check-integrations so those imports resolve to its node_modules.
const INTEGRATIONS = process.env.INTEGRATIONS === '1'
const harness = join(root, 'scripts', 'check-integrations')
if (INTEGRATIONS && !existsSync(join(harness, 'node_modules'))) {
  console.error('Install the integration packages first: npm --prefix scripts/check-integrations install')
  process.exit(1)
}
if (INTEGRATIONS) mkdirSync(join(harness, '.run'), { recursive: true })
const tmp = INTEGRATIONS ? mkdtempSync(join(harness, '.run', 'b-')) : mkdtempSync(join(tmpdir(), 'neram-web-examples-'))
let blocks = 0
const skipped = {}
const integration = new Set()
// ```js or ```jsx, with or without a title; not ```json. JSX is compiled with esbuild before it runs. A ```ts block
// runs only when its title is a .ts file (```ts title="slots.service.ts"), compiled with esbuild; others are types.
const BLOCK = /```(jsx?|ts)((?:[ \t][^\n]*)?)\n([\s\S]*?)```/g
const otherImport = (code) =>
  [...code.matchAll(/from '([^']+)'/g)].map((m) => m[1]).find((n) => n !== 'neramjs' && !n.startsWith('node:') && !(n in packages))
try {
  for (const f of files) {
    const text = readFileSync(join(docsDir, f), 'utf8')
    const rel = relative(root, join(docsDir, f))
    // Units to run: an untitled block alone, or the titled blocks of one example together.
    const units = []
    let group = null
    for (const m of text.matchAll(BLOCK)) {
      const before = text.slice(0, m.index)
      const line = before.split('\n').length + 1
      if (m[1] === 'ts' && !/title="[^"]*\.ts"/.test(m[2])) continue
      const piece = { code: m[3], line, jsx: m[1] === 'jsx', ts: m[1] === 'ts' }
      if (/title="[^"]*\.cjs"/.test(m[2])) units.push([{ ...piece, cjs: true }])
      else if (/title=/.test(m[2])) {
        if (!group || /^import /.test(m[3].trimStart())) units.push((group = []))
        group.push(piece)
      } else units.push([piece])
    }
    for (const unit of units) {
      const code = unit.map((p) => p.code).join('\n')
      const other = otherImport(code)
      if (other && !INTEGRATIONS) {
        integration.add(`${f} (${other})`)
        continue
      }
      if (!other && INTEGRATIONS) continue
      const absent = Object.keys(packages).find((name) => !packages[name] && code.includes(`from '${name}'`))
      if (absent) {
        skipped[absent] = (skipped[absent] ?? 0) + 1
        continue
      }
      if (unit[0].cjs) {
        // A CommonJS example: run it as a .cjs file, with require() pointed at the same build as the ESM examples.
        const cjsOf = (entry) => {
          const path = fileURLToPath(href(entry)).replace(/\.js$/, '.cjs')
          return existsSync(path) ? path : null
        }
        const src = toModule(code, rel, unit[0].line).replace(/require\('(neramjs|@neramjs\/[a-z]+)'\)/g, (all, name) => {
          const path = cjsOf(name === 'neramjs' ? neram.index : packages[name])
          return path ? `require(${JSON.stringify(path)})` : all
        })
        const file = join(tmp, `b${blocks++}.cjs`)
        writeFileSync(file, src)
        try {
          createRequire(import.meta.url)(file)
        } catch (e) {
          failures++
          console.error(`✖ ${rel}:${unit[0].line}: block threw ${e.message}\n`)
        }
        continue
      }
      // Imports go first, so a later file of a titled example can import what an earlier one needs.
      const lines = unit.flatMap((p) => toModule(p.code, rel, p.line).split('\n'))
      const imports = [...new Set(lines.filter((l) => /^import .* from '/.test(l)))]
      const body = lines.filter((l) => !/^import .* from '/.test(l))
      const file = join(tmp, `b${blocks++}.mjs`)
      const source = [...imports, ...body].join('\n')
      const loader = unit.some((p) => p.ts) ? 'ts' : unit.some((p) => p.jsx) ? 'jsx' : null
      writeFileSync(file, loader ? await compile(source, loader) : source)
      try {
        await import(pathToFileURL(file).href)
      } catch (e) {
        failures++
        console.error(`✖ ${rel}:${unit[0].line}: block threw ${e.message}\n`)
      }
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}

console.log(`${blocks} blocks, ${checks} checks, ${failures} failures (${neram.source})`)
for (const [name, n] of Object.entries(skipped)) console.log(`${n} ${name} blocks skipped: not installed`)
if (integration.size) console.log(`${integration.size} blocks use other packages, checked by npm run check:integrations`)
process.exit(failures ? 1 : 0)
