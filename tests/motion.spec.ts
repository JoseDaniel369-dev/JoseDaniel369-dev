import { expect, test, type Locator, type Page } from '@playwright/test'
import { ready, sitePages, stubGithub } from './helpers'

// El resto de pruebas corren con «reducir movimiento» para medir el estado final. Aquí se mide el movimiento de
// verdad, así que se anula esa preferencia (y con ella el scroll suave: se salta con behavior 'instant').
test.use({ reducedMotion: 'no-preference' })

const frames = (page: Page) =>
  page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))

/**
 * Coloca la página de modo que el borde superior de `el` quede a `fromTop` píxeles de la parte alta de la ventana.
 * Las secciones usan content-visibility con alturas estimadas: al saltar, las que quedan cerca se pintan, cambian de
 * alto y lo que buscamos se mueve. Por eso se vuelve a medir y corregir hasta que la maquetación se estabiliza
 * (el desvío depende de las fuentes de cada sistema: en Linux es distinto que en Windows).
 */
async function scrollTo(page: Page, el: Locator, fromTop: number) {
  let offBy = Infinity
  for (let i = 0; i < 8 && Math.abs(offBy) > 1; i++) {
    offBy = await el.evaluate((node, offset) => {
      const d = node.getBoundingClientRect().top - offset
      if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: 'instant' })
      return d
    }, fromTop)
    await frames(page)
  }
  if (Math.abs(offBy) > 1) throw new Error(`La maquetación no se estabiliza: faltan ${Math.round(offBy)} px para colocar el elemento`)
}

const opacityOf = (el: Locator) => el.evaluate((node) => Number(getComputedStyle(node).opacity))

test.beforeEach(async ({ page }) => {
  const supported = await page.evaluate(() => CSS.supports('animation-timeline', 'view()'))
  test.skip(!supported, 'Este navegador no soporta animaciones ligadas al scroll')
})

test.describe('Aparición al hacer scroll', () => {
  for (const path of ['/', '/en/', '/proyectos/se7en/', '/proyectos/jfood/']) {
    test(`${path}: todo lo que aparece termina visible y nada del primer pantallazo se anima`, async ({ page }) => {
      await stubGithub(page)
      await page.goto(path)
      await ready(page)

      // El hero y la cabecera de un caso pueden ser el LCP: no llevan animación de entrada.
      await expect(page.locator('.hero .reveal, .case__head .reveal')).toHaveCount(0)

      const items = page.locator('.reveal')
      const total = await items.count()
      expect(total).toBeGreaterThan(0)

      for (let i = 0; i < total; i++) {
        const item = items.nth(i)
        await item.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
        await frames(page)
        expect(await opacityOf(item), `.reveal nº ${i} (${await item.evaluate((n) => n.className)})`).toBe(1)
      }
    })
  }

  test('en un caso, lo que queda por debajo está oculto hasta que se llega a ello', async ({ page }) => {
    await page.goto('/proyectos/se7en/')
    await ready(page)
    const last = page.locator('.reveal').last()
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await frames(page)
    expect(await opacityOf(last)).toBeLessThan(0.05)
    await last.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await frames(page)
    expect(await opacityOf(last)).toBe(1)
  })

  test('un salto a un ancla no deja secciones a medio mostrar', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    // Salto instantáneo: con scroll suave la página tarda en llegar y a mitad de camino la sección sigue lejos.
    await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' })
    await page.evaluate(() => {
      location.hash = '#faq'
    })
    for (const sel of ['#faq .shead', '#faq .faq__list']) {
      await expect.poll(() => opacityOf(page.locator(sel)), { message: sel }).toBe(1)
    }
  })
})

test.describe('El hilo del proceso', () => {
  test('el hilo se rellena al avanzar y el número del primer paso se enciende', async ({ page }, info) => {
    const desktop = info.project.name === 'desktop'
    await page.goto('/')
    await ready(page)

    // Escritorio: un hilo horizontal en .steps. Móvil: un hilo vertical por paso, empezando por el primero.
    const holder = page.locator(desktop ? '.steps' : '.stepc').first()
    const circle = page.locator('.stepc__n').first()
    const thread = () =>
      holder.evaluate((node, isDesktop) => {
        const t = getComputedStyle(node, '::after').transform
        if (t === 'none') return 1
        const m = new DOMMatrix(t)
        return isDesktop ? m.a : m.d
      }, desktop)
    const fill = () => circle.evaluate((node) => getComputedStyle(node).backgroundColor)

    // El paso acaba de asomar por abajo: todavía sin rellenar.
    const viewport = page.viewportSize()!.height
    await scrollTo(page, holder, viewport - 24)
    const before = { thread: await thread(), fill: await fill() }
    expect(before.thread).toBeLessThan(0.5)

    // El paso ya está en la parte alta: relleno del todo.
    await scrollTo(page, holder, viewport * 0.15)
    const after = { thread: await thread(), fill: await fill() }
    expect(after.thread).toBe(1)
    expect(after.fill).not.toBe(before.fill)
  })
})

test.describe('FAQ desplegable', () => {
  test('la respuesta se abre y se cierra', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    const item = page.locator('.faq__item').first()
    const answer = item.locator('p')

    await item.locator('summary').click()
    await expect(item).toHaveAttribute('open', '')
    await expect(answer).toBeVisible()
    // Termina el despliegue: la respuesta ocupa su alto real.
    await expect.poll(async () => (await answer.boundingBox())?.height ?? 0).toBeGreaterThan(20)

    await item.locator('summary').click()
    await expect(item).not.toHaveAttribute('open', '')
    await expect(answer).toBeHidden()
  })
})

test.describe('Transiciones entre páginas', () => {
  const names = (page: Page) =>
    page.evaluate(() =>
      [...document.querySelectorAll('*')]
        .map((el) => getComputedStyle(el).viewTransitionName)
        .filter((n) => n && n !== 'none'),
    )

  // Un nombre repetido en una página cancela la transición entera: es el fallo silencioso que hay que vigilar.
  for (const p of sitePages) {
    test(`${p.path}: los nombres de transición son únicos`, async ({ page }) => {
      await stubGithub(page)
      await page.goto(p.path)
      await ready(page)
      const found = await names(page)
      expect(new Set(found).size, found.join(', ')).toBe(found.length)
      expect(found).toContain('site-bar')

      // Cada caso lleva su propio título (h1) y el del otro caso (enlace «siguiente»). En la portada los títulos están
      // en una sección que el navegador puede no haber pintado todavía, así que ahí solo se vigila que no se repitan.
      if (p.key === 'se7en' || p.key === 'jfood') {
        expect(found, p.path).toEqual(expect.arrayContaining(['case-title-se7en', 'case-title-jfood']))
      }
    })
  }

  // Sin stubGithub a propósito: con la interceptación de peticiones de Playwright (page.route) Chrome omite las
  // transiciones entre documentos. La página de JfooD solo pide datos a GitHub cuando el panel entra en pantalla y
  // aquí no se baja hasta él.
  test('portada → caso de Se7en → caso de JfooD: el navegador anima cada salto y no hay errores', async ({ page }) => {
    const problems: string[] = []
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
    // Cada documento nuevo anota si el navegador le aplicó una transición de vista al revelarse.
    await page.addInitScript(() => {
      window.addEventListener('pagereveal', (e) => {
        ;(window as unknown as { __vt: boolean }).__vt = !!(e as Event & { viewTransition?: unknown }).viewTransition
      })
    })
    const transitioned = () => page.evaluate(() => (window as unknown as { __vt?: boolean }).__vt)
    const supported = () => page.evaluate(() => 'PageRevealEvent' in window)

    await page.goto('/')
    await ready(page)
    const canTransition = await supported()
    await page.locator('#proyectos a[href$="proyectos/se7en/"]').first().click()
    await expect(page).toHaveURL(/\/proyectos\/se7en\/$/)
    await ready(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Se7en')
    if (canTransition) expect(await transitioned(), 'portada → Se7en sin transición de vista').toBe(true)

    await page.locator('.casecta__next').click()
    await expect(page).toHaveURL(/\/proyectos\/jfood\/$/)
    await ready(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('JfooD')
    if (canTransition) expect(await transitioned(), 'Se7en → JfooD sin transición de vista').toBe(true)

    expect(problems).toEqual([])
  })
})

test.describe('Con «reducir movimiento» la web queda estática', () => {
  test.use({ reducedMotion: 'reduce' })

  test('ni aparición, ni transición de página, ni FAQ animado', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    const state = await page.evaluate(() => ({
      reveal: getComputedStyle(document.querySelector('.reveal')!).animationName,
      bar: getComputedStyle(document.querySelector('.bar')!).viewTransitionName,
      faq: getComputedStyle(document.querySelector('.faq__item')!, '::details-content').transitionProperty,
    }))
    expect(state.reveal).toBe('none')
    expect(state.bar).toBe('none')
    expect(state.faq).not.toContain('block-size')
  })
})
