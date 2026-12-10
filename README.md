# neramjs-website

The documentation site and playground for [neramjs](https://github.com/varksh05/neramjs), built with
[Fumadocs](https://fumadocs.dev) on Next.js and served from Cloudflare at [neramjs.dev](https://neramjs.dev).

```bash
npm install
npm run dev             # http://localhost:3000
npm run build           # static site in out/
npm run check           # type check + every docs example
```

- Pages are in `content/docs/*.mdx`; the sidebar order is in `content/docs/meta.json`.
- Every ```` ```js ```` block is run by `npm run check:examples`, and each `// → value` comment is asserted, so the
  outputs shown in the docs are real.
- The playground (`/playground`) runs code in a Web Worker against a browser bundle of neramjs that
  `npm run dev` and `npm run build` generate in `public/playground/lib`. Examples are in `lib/playground/examples.ts`.
- Site name, URL and links are in `lib/shared.ts`.
- `npm run bench:libraries` times neramjs, Luxon, Day.js and date-fns on the operations in the table on
  `/docs/performance` (about 3 minutes; `QUICK=1` for a rough 20-second run, `ONLY='time zone'` for some rows).
  The other libraries are pinned in `devDependencies`.

## Which neramjs the docs use

The examples and the playground use the **published** `neramjs` package from `package.json`, so the site shows
exactly what `npm i neramjs` gives. After a library release, bump it here:

```bash
npm install neramjs@latest @neramjs/recur@latest @neramjs/cron@latest @neramjs/slots@latest
```

To write docs for a feature before it is released, point the scripts at a local checkout of the library. They
use its builds, so run `npm run build` there and in each of its `packages/*` first:

```bash
NERAM_DIR=../neram npm run check:examples
NERAM_DIR=../neram npm run dev
```

Merge those docs once the release is on npm, or the checks on `main` will fail.

## Deploying

The site is a static export served by a Cloudflare Worker on [neramjs.dev](https://neramjs.dev), set up in
`wrangler.toml` (static assets only; Cloudflare creates the DNS record and certificate). Deploy from `main`:

```bash
npm run deploy:cf       # next build, then wrangler deploy (log in once with npx wrangler login)
npm run preview:cf      # serve out/ locally the way Cloudflare does, after npm run build
```

Moved pages are redirected in `public/_redirects`, which `npm run check:links` checks. Page views can be counted
with Cloudflare Web Analytics (no cookies), turned on for neramjs.dev in the Cloudflare dashboard.
