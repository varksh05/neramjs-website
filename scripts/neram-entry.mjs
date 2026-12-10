/**
 * Where the docs scripts load neramjs and its packages (@neramjs/recur, cron, slots, calendar, ical, natural) from.
 *
 * - Default: the published packages in node_modules (the versions in package.json), so the docs and the
 *   playground show exactly what `npm i` gives.
 * - NERAM_DIR=../neram: the builds in a local checkout of the library, to check docs for a feature before it is
 *   released. Run `npm run build` there and in each of its packages/* first.
 *
 * A package that isn't installed (or built) is `null`; the docs blocks that import it are skipped.
 */
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
/** Import name → package folder in the neramjs repo. */
export const PACKAGES = {
  recur: '@neramjs/recur', cron: '@neramjs/cron', slots: '@neramjs/slots',
  calendar: '@neramjs/calendar', ical: '@neramjs/ical', natural: '@neramjs/natural',
}

export function neramEntries() {
  if (process.env.NERAM_DIR) {
    const dir = resolve(root, process.env.NERAM_DIR)
    const index = join(dir, 'dist', 'index.js')
    if (!existsSync(index)) throw new Error(`NERAM_DIR: no neramjs build at ${dir}/dist: run npm run build there`)
    const pkg = (name) => {
      const file = join(dir, 'packages', name, 'dist', 'index.js')
      return existsSync(file) ? file : null
    }
    return {
      source: `local build at ${dir}`,
      index,
      ...Object.fromEntries(Object.keys(PACKAGES).map((k) => [k, pkg(k)])),
      version: JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version,
    }
  }
  const require = createRequire(join(root, 'package.json'))
  const pkgDir = dirname(require.resolve('neramjs/package.json'))
  const { version } = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
  const pkg = (name) => {
    try {
      return join(dirname(require.resolve(`${name}/package.json`)), 'dist', 'index.js')
    } catch {
      return null
    }
  }
  return {
    source: `npm package neramjs@${version}`,
    index: join(pkgDir, 'dist', 'index.js'),
    ...Object.fromEntries(Object.entries(PACKAGES).map(([k, name]) => [k, pkg(name)])),
    version,
  }
}
