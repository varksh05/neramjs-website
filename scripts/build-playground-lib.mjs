/**
 * Bundles neramjs (the npm package, or a local checkout with NERAM_DIR) into public/playground/lib so the
 * playground can import it in the browser. Both entry points share one chunk of core code, so values
 * from `neramjs/recur` are the same Neram class as values from `neramjs`.
 *
 * The output is generated on every dev and build run, so it is not committed.
 */
import { build } from 'esbuild'
import { rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { neramEntries } from './neram-entry.mjs'

const root = resolve(import.meta.dirname, '..')
const outdir = join(root, 'public', 'playground', 'lib')
const neram = neramEntries()

rmSync(outdir, { recursive: true, force: true })
await build({
  entryPoints: { neramjs: neram.index, recur: neram.recur },
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: 'es2022',
  outdir,
  chunkNames: 'chunk-[hash]',
  logLevel: 'warning',
})
writeFileSync(join(outdir, 'version.json'), JSON.stringify({ version: neram.version }) + '\n')
console.log(`playground: bundled ${neram.source} into public/playground/lib`)
