// Runs after the build: writes the home page into dist/index.html so it shows before any script loads,
// and tells the browser early about the fonts and hero toys it will need.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const { render, shared } = await import(new URL('../.ssr/prerender.js', import.meta.url))
const body = render()
const toys = [...body.matchAll(/<image href="([^"]+)"/g)].map((m) => `<link rel="preload" as="image" href="${m[1]}" fetchpriority="high">`)
const fonts = readdirSync('dist/assets')
  .filter((f) => /^(gabarito|figtree)-latin-wght-normal/.test(f))
  .map((f) => `<link rel="preload" as="font" type="font/woff2" href="./assets/${f}" crossorigin>`)
if (toys.length === 0 || fonts.length !== 2) throw new Error(`Expected hero toys and 2 fonts, found ${toys.length} and ${fonts.length}`)

// The site lives in a sub-folder on GitHub Pages, so a path from the root would break every image.
if (/(?:src|href|srcset)="\/(?!\/)/i.test(body)) throw new Error('A path starts with "/"; use "./"')

const html = readFileSync('dist/index.html', 'utf8')
  .replace('</title>', `</title>\n    ${[...fonts, ...toys].join('\n    ')}`)
  .replace('<script type="module"', '<script type="module" fetchpriority="high"')
  .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
writeFileSync('dist/index.html', html)

// A missing page can be any number of folders deep, so its way home has to be the full address.
process.loadEnvFile('.env')
const site = process.env.VITE_SITE_URL
if (!site?.endsWith('/')) throw new Error('VITE_SITE_URL in .env must end in a slash')
writeFileSync('dist/404.html', readFileSync('dist/404.html', 'utf8').replace('href="./"', `href="${site}"`))

// One small page per toy: the preview for chats, then straight on to the toy itself.
const esc = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
for (const t of shared) {
  if (!existsSync(`dist/share/${t.id}.jpg`)) throw new Error(`No share picture for ${t.id}. Run scripts/share-images.mjs`)
  const url = `${site}toy/${t.id}/`
  mkdirSync(`dist/toy/${t.id}`, { recursive: true })
  writeFileSync(`dist/toy/${t.id}/index.html`, `<!doctype html>
<html lang="en-PH">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(t.title)}, ${esc(t.site)}</title>
    <meta name="description" content="${esc(t.description)}" />
    <meta name="robots" content="noindex" />
    <meta property="og:site_name" content="${esc(t.site)}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${esc(t.title)}" />
    <meta property="og:description" content="${esc(t.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${site}share/${t.id}.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <script>location.replace('../../#/toy/${t.id}')</script>
  </head>
  <body><p><a href="../../#/toy/${t.id}">${esc(t.title)}</a></p></body>
</html>
`)
}

rmSync('.ssr', { recursive: true })
console.log(`Pre-built home page: ${Math.round(html.length / 1024)} KB, ${toys.length} toys and ${fonts.length} fonts preloaded. ${shared.length} share pages`)
