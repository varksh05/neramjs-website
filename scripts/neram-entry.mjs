/**
 * Where the docs scripts load neramjs from.
 *
 * - Default: the published package in node_modules (the version in package.json), so the docs and the
 *   playground show exactly what `npm i neramjs` gives.
 * - NERAM_DIR=../neram: the TypeScript source of a local checkout of the library, to check docs for a
 *   feature before it is released.
 */
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')

export function neramEntries() {
  if (process.env.NERAM_DIR) {
    const dir = resolve(root, process.env.NERAM_DIR)
    if (!existsSync(join(dir, 'src', 'index.ts'))) throw new Error(`NERAM_DIR: no neramjs source at ${dir}`)
    return {
      source: `local source at ${dir}`,
      index: join(dir, 'src', 'index.ts'),
      recur: join(dir, 'src', 'recur', 'index.ts'),
      version: JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version,
    }
  }
  const require = createRequire(join(root, 'package.json'))
  const pkgDir = dirname(require.resolve('neramjs/package.json'))
  const { version } = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
  return {
    source: `npm package neramjs@${version}`,
    index: join(pkgDir, 'dist', 'index.js'),
    recur: join(pkgDir, 'dist', 'recur', 'index.js'),
    version,
  }
}
