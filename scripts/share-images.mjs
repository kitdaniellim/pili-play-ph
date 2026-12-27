// Makes public/share/<toy>.jpg, the picture a chat shows when that toy is shared. Run it after adding a toy or changing a price:
//   npm run dev                                       (leave it running)
//   npm install --no-save playwright-core
//   node scripts/share-images.mjs http://localhost:5173/
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const base = process.argv[2] ?? 'http://localhost:5173/'
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto(base)
await page.waitForSelector('.card')
mkdirSync('public/share', { recursive: true })

// Take the finished tiles and prices off the shop's own cards, so the pictures always match the site.
// The category tabs show every toy in its square tile; "All" stretches two of them.
const cards = []
for (const tab of (await page.locator('.tabs button').all()).slice(2)) {
  await tab.click()
  await page.waitForTimeout(700)
  cards.push(...await page.evaluate(() => [...document.querySelectorAll('.card')].map((c) => ({
    id: c.querySelector('[data-card-photo]').dataset.cardPhoto,
    tile: c.querySelector('.tile').outerHTML.replaceAll('loading="lazy"', '').replace(/sizes="[^"]*"/g, 'sizes="1100px"'),
    name: c.querySelector('h3').textContent,
    price: c.querySelector('.price').innerHTML.replace(/<span>Ages.*$/, ''),
  }))))
}
await page.evaluate(() => {
  document.head.insertAdjacentHTML('beforeend', `<style>
    * { animation: none !important; transition: none !important }
    body { overflow: hidden } #root { padding: 0 }
    .share-card { display: grid; grid-template-columns: 630px 1fr; width: 1200px; height: 630px; background: var(--cream) }
    .share-card .tile { width: 630px; height: 630px; border-radius: 0; aspect-ratio: auto }
    .share-card > div:last-child { display: flex; flex-direction: column; padding: 64px 48px 52px 56px }
    .share-card h1 { font-size: 74px; font-weight: 800; line-height: 1 }
    .share-card .price { margin-top: 26px; font-size: 52px }
    .share-card .logo { margin-top: auto } .share-card .logo img:first-child { width: 62px; height: auto } .share-card .logo .wordmark { width: 178px }
  </style>`)
})
const logo = '<div class="logo" style="gap:16px;margin-right:0"><img src="./mark.svg" alt=""><img class="wordmark" src="./wordmark.webp" alt=""></div>'
for (const card of cards) {
  await page.evaluate(async ([c, logo]) => {
    document.body.innerHTML = `<div class="share-card">${c.tile}<div><h1>${c.name}</h1><p class="price">${c.price}</p>${logo}</div></div>`
    await document.fonts.ready
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})))
  }, [card, logo])
  await page.waitForTimeout(150)
  await page.screenshot({ path: `public/share/${card.id}.jpg`, type: 'jpeg', quality: 84 })
}
await browser.close()
console.log(`${cards.length} share pictures`)
