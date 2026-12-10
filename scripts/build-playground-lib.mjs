/**
 * Bundles neramjs and its packages (from npm, or a local checkout with NERAM_DIR) into public/playground/lib so the
 * playground can import them in the browser. The entry points share one chunk of core code, so values from
 * `@neramjs/recur` are the same Neram class as values from `neramjs`.
 *
 * `recur-compat.js` serves old share links that import from `neramjs/recur`, which neramjs 0.3 split into
 * `@neramjs/recur` and `@neramjs/cron`.
 *
 * The output is generated on every dev and build run, so it is not committed.
 */
import { build } from 'esbuild'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { neramEntries, PACKAGES } from './neram-entry.mjs'

const root = resolve(import.meta.dirname, '..')
const outdir = join(root, 'public', 'playground', 'lib')
const neram = neramEntries()
const missing = Object.entries(PACKAGES).filter(([k]) => !neram[k]).map(([, name]) => name)
if (missing.length) throw new Error(`playground: ${missing.join(', ')} not installed`)

rmSync(outdir, { recursive: true, force: true })
const tmp = mkdtempSync(join(tmpdir(), 'neram-playground-'))
const compat = join(tmp, 'recur-compat.mjs')
writeFileSync(compat, `export * from ${JSON.stringify(neram.recur)}\nexport { cron, Cron } from ${JSON.stringify(neram.cron)}\n`)
await build({
  entryPoints: {
    neramjs: neram.index, recur: neram.recur, cron: neram.cron, slots: neram.slots,
    calendar: neram.calendar, ical: neram.ical, natural: neram.natural, 'recur-compat': compat,
  },
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: 'es2022',
  outdir,
  chunkNames: 'chunk-[hash]',
  logLevel: 'warning',
}).finally(() => rmSync(tmp, { recursive: true, force: true }))
writeFileSync(join(outdir, 'version.json'), JSON.stringify({ version: neram.version }) + '\n')
console.log(`playground: bundled ${neram.source} and its packages into public/playground/lib`)
