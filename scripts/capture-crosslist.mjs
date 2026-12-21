// Capturas reales de CrossList (la lista de ejemplo, con datos inventados) para el caso de estudio.
// Script puntual: no forma parte del build.
// Uso:  node scripts/capture-crosslist.mjs [carpeta-de-salida]
// Por defecto escribe en public/shots/crosslist/. Las imágenes se suben al repositorio.
//
// Cada captura sale en dos tamaños (para srcset): 780 y 390 px de ancho, en WebP. Se recodifica con el propio
// Chromium, sin dependencias extra. Es una app propia: no hay permisos de terceros que pedir.
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const SITE = process.env.CROSSLIST_URL ?? 'https://croist-930bd.web.app'
const out = path.resolve(process.argv[2] ?? 'public/shots/crosslist')
fs.mkdirSync(out, { recursive: true })

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' })

// Página auxiliar que convierte un PNG en WebP con el codificador del navegador.
const encoder = await browser.newPage()
await encoder.goto('about:blank')
async function toWebp(png) {
  const b64 = await encoder.evaluate(async (data) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + data
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    canvas.getContext('2d').drawImage(img, 0, 0)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.8))
    return await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result).split(',')[1])
      reader.readAsDataURL(blob)
    })
  }, png.toString('base64'))
  return Buffer.from(b64, 'base64')
}

// name: archivo de salida · prepare: deja la app en la pantalla que se quiere enseñar
const shots = [
  { name: 'objetivo', prepare: async () => {} },
  {
    name: 'lista',
    prepare: async (page) => {
      await page.getByRole('button', { name: 'Ver la lista completa' }).click()
    },
  },
]

for (const scale of [2, 1]) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: scale,
    isMobile: scale >= 1,
    hasTouch: true,
    reducedMotion: 'reduce',
    locale: 'es-ES',
    timezoneId: 'Europe/Madrid',
  })
  const page = await ctx.newPage()
  for (const shot of shots) {
    await page.goto(SITE + '/probar', { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await shot.prepare(page)
    await page.waitForTimeout(1500)
    const width = Math.round(390 * scale)
    const file = path.join(out, `${shot.name}-mobile-${width}.webp`)
    fs.writeFileSync(file, await toWebp(await page.screenshot({ type: 'png' })))
    console.log(`${path.relative(process.cwd(), file)}  ${(fs.statSync(file).size / 1024).toFixed(0)} KB`)
  }
  await ctx.close()
}

await browser.close()
