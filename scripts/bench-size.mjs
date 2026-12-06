/**
 * Bundle sizes for /docs/benchmarks and the home page: what the booking app's date code (scripts/bench-app/) adds to
 * a browser bundle, for each library. The same code that npm run bench:app times, bundled with esbuild (minified,
 * ESM, browser) and gzipped at level 9.
 *
 *   npm run bench:size
 *
 * Also gives the size of the smallest snippet (one time-zone conversion and format), to show how each library's
 * size changes from one task to a whole app.
 */
import { gzipSync } from 'node:zlib'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const esbuild = await import(createRequire(import.meta.url).resolve('esbuild'))

const app = (file) => `export * from './scripts/bench-app/${file}'`
const entries = {
  'one conversion': {
    neramjs: `import { neram } from 'neramjs'\nexport const f = (iso) => neram(iso).tz('America/New_York').format('YYYY-MM-DD HH:mm')`,
    Luxon: `import { DateTime } from 'luxon'\nexport const f = (iso) => DateTime.fromISO(iso, { zone: 'America/New_York' }).toFormat('yyyy-MM-dd HH:mm')`,
    'Day.js': `import dayjs from 'dayjs'\nimport utc from 'dayjs/plugin/utc.js'\nimport tz from 'dayjs/plugin/timezone.js'\ndayjs.extend(utc)\ndayjs.extend(tz)\nexport const f = (iso) => dayjs(iso).tz('America/New_York').format('YYYY-MM-DD HH:mm')`,
    'date-fns': `import { format } from 'date-fns'\nimport { TZDate } from '@date-fns/tz'\nexport const f = (iso) => format(new TZDate(iso, 'America/New_York'), 'yyyy-MM-dd HH:mm')`,
  },
  'booking app': {
    neramjs: app('neramjs.mjs'),
    'neramjs + packages': app('neramjs-packages.mjs'),
    Luxon: app('luxon.mjs'),
    'Day.js': app('dayjs.mjs'),
    'date-fns': app('date-fns.mjs'),
  },
  'neramjs packages': {
    neramjs: `export { neram } from 'neramjs'`,
    'neramjs + @neramjs/recur': `export { neram } from 'neramjs'\nexport { rrule } from '@neramjs/recur'`,
    'neramjs + @neramjs/cron': `export { neram } from 'neramjs'\nexport { cron } from '@neramjs/cron'`,
    'neramjs + @neramjs/slots': `export { neram } from 'neramjs'\nexport { createSlotEngine } from '@neramjs/slots'`,
  },
}

const results = {}
for (const [group, libs] of Object.entries(entries)) {
  results[group] = {}
  console.error(group)
  for (const [lib, contents] of Object.entries(libs)) {
    const out = await esbuild.build({
      stdin: { contents, resolveDir: root, loader: 'js' },
      bundle: true,
      minify: true,
      format: 'esm',
      platform: 'browser',
      write: false,
      logLevel: 'error',
    })
    const bytes = out.outputFiles[0].contents
    const kb = gzipSync(bytes, { level: 9 }).length / 1000
    results[group][lib] = +kb.toFixed(1)
    console.error(`  ${lib.padEnd(26)} ${(bytes.length / 1000).toFixed(1).padStart(6)} KB min  ${kb.toFixed(1).padStart(5)} KB gzip`)
  }
}
console.log(JSON.stringify(results, null, 2))
