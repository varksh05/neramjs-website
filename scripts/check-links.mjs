/**
 * Checks every internal /docs link in content/docs: that the page exists and, for a link with #anchor, that the
 * page has a heading with that anchor. Fenced code blocks are ignored. Also checks the destinations of the
 * redirects in public/_redirects.
 *
 *   npm run check:links
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const dir = join(root, 'content', 'docs')
const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.mdx'))

/** content/docs/(neramjs)/rules.mdx → /docs/rules; slots/api/index.mdx → /docs/slots/api */
const slug = (f) => {
  const p = f.replace(/\([^)]+\)\//g, '').replace(/\.mdx$/, '').replace(/(^|\/)index$/, '')
  return '/docs' + (p ? '/' + p : '')
}
/** A heading's anchor, as fumadocs makes it (GitHub style). */
const anchor = (heading) =>
  heading.toLowerCase().replace(/<[^>]+>/g, '').replace(/[`*_]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s/g, '-')

const pages = new Map()
for (const f of files) {
  const text = readFileSync(join(dir, f), 'utf8').replace(/```[\s\S]*?```/g, '')
  pages.set(slug(f), { f, text, anchors: new Set([...text.matchAll(/^#{2,4} (.+)$/gm)].map((m) => anchor(m[1]))) })
}

let bad = 0
const check = (where, link) => {
  const [rawPath, hash] = link.split('#')
  const path = rawPath.replace(/\/$/, '') || '/docs'
  const target = pages.get(path)
  if (!target) return void (bad++, console.error(`✖ ${where}: no page for ${link}`))
  if (hash && !target.anchors.has(hash)) bad++, console.error(`✖ ${where}: ${path} has no heading #${hash}`)
}
for (const { f, text } of pages.values()) {
  for (const m of text.matchAll(/(?:\]\(|href=["'{]+)(\/docs[^)"'}\s]*)/g)) check(`content/docs/${f}`, m[1])
}
// public/_redirects: `source destination status` per line, # for comments.
for (const line of readFileSync(join(root, 'public', '_redirects'), 'utf8').split('\n')) {
  const [source, destination] = line.trim().split(/\s+/)
  if (source && !source.startsWith('#') && destination?.startsWith('/docs')) check(`_redirects ${source}`, destination)
}

console.log(`${pages.size} pages, ${bad} bad links`)
process.exit(bad ? 1 : 0)
