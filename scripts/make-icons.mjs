// Site and app icons, from the SousChef mark (the chef's kiss).
//   Source: public/images/souschef-mark.svg (full-bleed square, 1000 x 1000,
//   light amber #FFE7A3 on portfolio orange #FF2A00, two colours).
//   Favicon + home-screen icons are rendered from that file.
//   Link preview (og-image): the mark bleeding off the left and bottom edges, plus the name.
//   node scripts/make-icons.mjs          (needs: npm i --no-save playwright)
//   After changing the artwork, bump ICON_V in index.html and public/manifest.json
//   so browsers, home screens and link previews fetch the new files.
// Writes public/favicon.svg and public/icons/*.png.
import fs from 'node:fs'
import { chromium } from 'playwright'

const ORANGE = '#FF2A00'
const MARK = fs.readFileSync('public/images/souschef-mark.svg', 'utf8')
const INNER = MARK.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')

// radius: corner radius as a fraction of the side (0 = full square).
// scale < 1 shrinks the artwork inside an orange field (Android maskable safe zone).
// The chef's body runs off the left and bottom edges, so a smaller icon is anchored to the
// bottom-left corner (the body keeps bleeding off) instead of being centred in a box.
function iconSvg({ size = 512, radius = 0, scale = 1 }) {
  const rx = Math.round(radius * 1000)
  const off = ((1 - scale) * 1000).toFixed(1)
  const body = scale === 1 ? INNER : `<g transform="translate(0 ${off}) scale(${scale})">${INNER}</g>`
  const clip = rx ? `<defs><clipPath id="r"><rect width="1000" height="1000" rx="${rx}"/></clipPath></defs><g clip-path="url(#r)">` : '<g>'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="${size}" height="${size}" role="img" aria-label="SousChef">${clip}<rect width="1000" height="1000" fill="${ORANGE}"/>${body}</g></svg>`
}

fs.mkdirSync('public/icons', { recursive: true })
// Browser tab: rounded square.
fs.writeFileSync('public/favicon.svg', iconSvg({ size: 64, radius: 0.22 }))

const b = await chromium.launch()
const png = async (file, size, opts) => {
  const p = await (await b.newContext({ viewport: { width: size, height: size } })).newPage()
  await p.setContent(`<html><body style="margin:0;background:transparent">${iconSvg({ size, ...opts })}</body></html>`)
  await p.screenshot({ path: file, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } })
  await p.close()
}
// Home-screen icons are full squares: iOS and Android round the corners themselves.
await png('public/icons/apple-touch-icon.png', 180, {})
await png('public/icons/icon-192.png', 192, {})
await png('public/icons/icon-512.png', 512, {})
await png('public/icons/icon-maskable-512.png', 512, { scale: 0.8 }) // head and hand inside Android's central safe circle
await png('public/icons/favicon-32.png', 32, { radius: 0.22 })
await png('public/icons/favicon-16.png', 16, { radius: 0.19 })

// Link preview (1200 x 630): the mark on the left, bleeding off the left and bottom
// edges like the app icon (its body runs off the square), and the name on the right.
const AMBER = '#FFE7A3'
const og = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage()
await og.setContent(`<html><body style="margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:${ORANGE};font-family:Arial,Helvetica,sans-serif">
  <svg viewBox="0 0 1000 1000" width="660" height="660" style="position:absolute;left:-20px;top:-30px">${INNER}</svg>
  <div style="position:absolute;left:620px;top:188px;color:${AMBER}">
    <div style="font-size:64px;font-weight:700;line-height:1.05">SousChef Lite</div>
    <div style="margin-top:22px;font-size:38px;font-weight:700;color:#fff">Cooking, made easy.</div>
    <div style="margin-top:34px;font:22px/1.65 'Courier New',monospace">3,090 free recipes &middot; no sign-up<br>Your data stays on your device.</div>
    <div style="margin-top:90px;font:700 16px 'Courier New',monospace;letter-spacing:0.04em">SOUSCHEF-HVJ5.VERCEL.APP</div>
  </div></body></html>`)
await og.screenshot({ path: 'public/icons/og-image.png' })
await b.close()
for (const f of fs.readdirSync('public/icons')) console.log(f, Math.round(fs.statSync(`public/icons/${f}`).size / 1024), 'KB')
