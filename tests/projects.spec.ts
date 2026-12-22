import { expect, test } from '@playwright/test'
import { homeProjects, HOME_LIMIT, inkOn, nextCase, projects, projectsByDate } from '../src/data/projects'
import { ready } from './helpers'

test.describe('Datos de los proyectos', () => {
  test('van del más reciente al más antiguo y la portada no crece sin límite', () => {
    const dates = projectsByDate.map((p) => p.date)
    expect(dates).toEqual([...dates].sort().reverse())
    for (const d of dates) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(homeProjects.length).toBeLessThanOrEqual(HOME_LIMIT)
    expect(homeProjects.every((p) => p.cover)).toBe(true)
  })

  test('«siguiente caso» recorre todos los casos y vuelve al primero', () => {
    const cases = projectsByDate.flatMap((p) => (p.casePage ? [p.casePage] : []))
    const seen = [cases[0]]
    while (seen.length < cases.length) seen.push(nextCase(seen[seen.length - 1]))
    expect(seen).toEqual(cases)
    expect(nextCase(cases[cases.length - 1])).toBe(cases[0])
  })

  test('el texto sobre el color de cada proyecto elige la tinta con más contraste', () => {
    expect(inkOn('#ffc21a')).toBe('#0a0a0a')
    expect(inkOn('#d90b0b')).toBe('#ffffff')
  })
})

test.describe('Proyectos en la portada', () => {
  test('van justo después del hero, con el más reciente como principal', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    expect(await page.locator('main > section').nth(1).getAttribute('id')).toBe('proyectos')
    const names = await page.locator('#proyectos h3').allInnerTexts()
    expect(names).toHaveLength(homeProjects.length)
    await expect(page.locator('.project--lead h3')).toHaveText('CrossList')
    await expect(page.getByRole('link', { name: `Ver todos los proyectos (${projects.length})` })).toHaveAttribute('href', /proyectos\/$/)
  })

  test('ningún proyecto queda escondido de lado', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    const width = page.viewportSize()!.width
    for (const li of await page.locator('.project').all()) {
      await li.scrollIntoViewIfNeeded()
      const box = (await li.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
    }
  })

  test('se puede tocar cualquier punto de una tarjeta', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    // Se toca la imagen, no el texto: el enlace del título cubre la tarjeta.
    const stage = page.locator('.project', { hasText: 'Se7en Antequera' }).locator('.project__stage')
    await stage.scrollIntoViewIfNeeded()
    const box = (await stage.boundingBox())!
    await page.mouse.click(box.x + box.width / 2, box.y + 30)
    await expect(page).toHaveURL(/\/proyectos\/se7en\/$/)
  })
})

test.describe('Página de todos los proyectos', () => {
  test('sin JavaScript están todos en el HTML', async ({ request }) => {
    const html = await (await request.get('/proyectos/')).text()
    for (const name of ['CrossList', 'Se7en Antequera', 'JfooD', 'Este portfolio']) expect(html).toContain(name)
    expect(html).not.toMatch(/<li hidden/)
  })

  test('los filtros enseñan solo lo suyo y anuncian cuántos hay', async ({ page }) => {
    await page.goto('/proyectos/')
    await ready(page)
    const shown = page.locator('.plist__items > li:visible h2')
    const filter = (name: string) => page.locator('.plist__filters').getByRole('button', { name, exact: true })
    await expect(shown).toHaveCount(projects.length)

    await filter('Para clientes').click()
    await expect(shown).toHaveText(['Se7en Antequera'])
    await expect(page.locator('.plist__count')).toHaveText('1 proyecto')
    await expect(filter('Para clientes')).toHaveAttribute('aria-pressed', 'true')

    await filter('Apps').click()
    await expect(shown).toHaveText(['CrossList', 'JfooD'])
    await filter('Todos').click()
    await expect(shown).toHaveCount(projects.length)
  })

  test('desde un caso, las migas y «Todos los proyectos» llevan aquí', async ({ page }) => {
    await page.goto('/proyectos/crosslist/')
    await ready(page)
    await expect(page.locator('.crumbs a').nth(1)).toHaveAttribute('href', /\/proyectos\/$/)
    await page.getByRole('link', { name: 'Todos los proyectos' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Todos los proyectos')
  })
})
