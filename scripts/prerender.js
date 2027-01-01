// Writes the rendered page into dist/index.html, so crawlers and link
// previews that don't run JavaScript still get the full content.
import { readFile, writeFile } from 'node:fs/promises'
import { html, structuredData } from '../node_modules/.tmp/prerender/prerender.js'

const file = new URL('../dist/index.html', import.meta.url)
const json = JSON.stringify(structuredData).replaceAll('<', '\\u003c')
let page = await readFile(file, 'utf8')

for (const [marker, content] of [
  ['<!--app-->', html],
  [
    '<!--structured-data-->',
    `<script type="application/ld+json">${json}</script>`,
  ],
]) {
  if (!page.includes(marker)) throw new Error(`${marker} missing from index.html`)
  page = page.replace(marker, () => content)
}

await writeFile(file, page)
