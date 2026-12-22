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
 * (el desvío depende de las fuentes de cada sistema: en Linux es distinto que en Windows). Las tarjetas que entran con el
 * scroll se mueven además con cada corrección, cada vez menos: según de dónde se parta hacen falta unas diez.
 */
async function scrollTo(page: Page, el: Locator, fromTop: number) {
  let offBy = Infinity
  for (let i = 0; i < 20 && Math.abs(offBy) > 1; i++) {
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

      // Lo mismo para las entradas con movimiento (.pop) y para las tarjetas de los carruseles de móvil.
      await expect(page.locator('.hero .pop, .case__head .pop')).toHaveCount(0)
      const pops = page.locator('.pop, .project, .principles li')
      const popCount = await pops.count()
      for (let i = 0; i < popCount; i++) {
        const item = pops.nth(i)
        await item.evaluate((node) => node.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }))
        await frames(page)
        expect(await opacityOf(item), `entrada nº ${i} (${await item.evaluate((n) => n.className)})`).toBe(1)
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

      // Cada caso lleva su propio título (h1) y el del caso siguiente (enlace «siguiente»). En la portada los títulos están
      // en una sección que el navegador puede no haber pintado todavía, así que ahí solo se vigila que no se repitan.
      if (p.key === 'se7en' || p.key === 'jfood' || p.key === 'crosslist') {
        expect(found, p.path).toContain(`case-title-${p.key}`)
        expect(found.filter((n) => n.startsWith('case-title-')), p.path).toHaveLength(2)
      }
    })
  }

  // Sin stubGithub a propósito: con la interceptación de peticiones de Playwright (page.route) Chrome omite las
  // transiciones entre documentos. La página de JfooD solo pide datos a GitHub cuando el panel entra en pantalla y
  // aquí no se baja hasta él.
  test('portada → caso de CrossList → Se7en → JfooD: el navegador anima cada salto y no hay errores', async ({ page }) => {
    const problems: string[] = []
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(`console ${m.type()}: ${m.text()}`))
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
    // Cada documento nuevo anota si el navegador le aplicó una transición de vista al revelarse.
    await page.addInitScript(() => {
      window.addEventListener('pagereveal', (e) => {
        ;(window as unknown as { __vt: boolean }).__vt = !!(e as Event & { viewTransition?: unknown }).viewTransition
      })
    })
    // `pagereveal` llega con el primer fotograma, que puede ser posterior a la hidratación: se espera a que se anote.
    const transitioned = async () => {
      await page.waitForFunction(() => (window as unknown as { __vt?: boolean }).__vt !== undefined)
      return page.evaluate(() => (window as unknown as { __vt?: boolean }).__vt)
    }
    const supported = () => page.evaluate(() => 'PageRevealEvent' in window)

    await page.goto('/')
    await ready(page)
    const canTransition = await supported()
    await page.locator('#proyectos a[href$="proyectos/crosslist/"]').first().click()
    await expect(page).toHaveURL(/\/proyectos\/crosslist\/$/)
    await ready(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('CrossList')
    if (canTransition) expect(await transitioned(), 'portada → CrossList sin transición de vista').toBe(true)

    await page.locator('.casecta__next').click()
    await expect(page).toHaveURL(/\/proyectos\/se7en\/$/)
    await ready(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Se7en')
    if (canTransition) expect(await transitioned(), 'CrossList → Se7en sin transición de vista').toBe(true)

    await page.locator('.casecta__next').click()
    await expect(page).toHaveURL(/\/proyectos\/jfood\/$/)
    await ready(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('JfooD')
    if (canTransition) expect(await transitioned(), 'Se7en → JfooD sin transición de vista').toBe(true)

    expect(problems).toEqual([])
  })
})

test.describe('Hero con los tres proyectos más recientes', () => {
  const word = (page: Page, scene: string) => page.locator(`.hero__title .scene-word[data-scene="${scene}"]`)
  const tab = (page: Page, name: string) => page.locator('.hero__screens').getByRole('button', { name, exact: true })

  // En pantallas estrechas el teléfono del hero se oculta (ver Hero.css), así que sus pestañas no existen.
  test.beforeEach(async ({ page: _page }, info) => {
    test.skip(info.project.name !== 'desktop', 'El teléfono del hero solo se muestra en pantallas anchas')
  })

  test('las pestañas cambian lo que enseña el teléfono y la palabra iluminada del titular', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    await expect(tab(page, 'CrossList')).toHaveAttribute('aria-pressed', 'true')
    await expect(word(page, 'app')).toHaveClass(/is-on/)

    await tab(page, 'Se7en Antequera').click()
    await expect(word(page, 'web')).toHaveClass(/is-on/)
    await expect(word(page, 'app')).not.toHaveClass(/is-on/)
    await expect(page.locator('.hero__caption')).toContainText('Captura real de la web de un cliente')
    await expect(page.locator('.hero__caption a')).toHaveAttribute('href', /proyectos\/se7en\/$/)

    await tab(page, 'JfooD').click()
    await expect(word(page, 'app')).toHaveClass(/is-on/)
    await expect(page.locator('.hero__caption')).toContainText('Maqueta ilustrativa')
  })

  test('sin que nadie toque nada, la barra de la pestaña activa pasa a la escena siguiente', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    await expect(word(page, 'app')).toHaveClass(/is-on/)
    // El reloj es la animación de la barra (5,5 s): al terminar pasa al proyecto siguiente.
    await expect(tab(page, 'Se7en Antequera')).toHaveAttribute('aria-pressed', 'true', { timeout: 9000 })
  })

  test('elegir una escena detiene la rotación', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    await tab(page, 'JfooD').click()
    await expect(page.locator('.hero__bar')).toHaveCount(0)
    await page.waitForTimeout(6500)
    await expect(tab(page, 'JfooD')).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('Cinta de tecnologías', () => {
  test('las dos filas corren en sentidos opuestos', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    const names = await page
      .locator('.marquee__track')
      .evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName.split(', ')[0]))
    expect(names).toEqual(['marquee-fwd', 'marquee-back'])
    // Además, cada fila se desplaza con el scroll (propiedad `translate`, en sentidos opuestos).
    const par = await page
      .locator('.marquee__track')
      .evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName.split(', ')[1]))
    expect(par).toEqual(['marquee-par-fwd', 'marquee-par-back'])
  })
})

test.describe('Cifras que cuentan', () => {
  test('al llegar a la cifra cuenta hasta su valor real, que además está siempre en el texto', async ({ page }) => {
    await page.goto('/proyectos/se7en/')
    await ready(page)
    const big = page.locator('.tile__big', { hasText: '140' })
    await expect(big.locator('.count__real')).toHaveText('140')
    // El contador es CSS puro: su valor actual es la propiedad registrada --n, que la animación va cambiando.
    const shown = async () => Number(await big.locator('.count__anim').evaluate((n) => getComputedStyle(n).getPropertyValue('--n')))

    // Recién asoma por abajo: todavía contando desde cero.
    await scrollTo(page, big, page.viewportSize()!.height - 24)
    expect(await shown()).toBeLessThan(140)
    // En el centro de la pantalla ya está en su valor.
    await scrollTo(page, big, page.viewportSize()!.height * 0.4)
    expect(await shown()).toBe(140)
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

  test('ni fondo animado, ni palabras que suben, ni cinta, ni contadores, ni inclinación', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    const state = await page.evaluate(() => {
      const cs = (sel: string, pseudo?: string) => getComputedStyle(document.querySelector(sel)!, pseudo)
      return {
        aurora: cs('.aurora', '::before').animationName,
        words: cs('.hero__title .kw__in').animationName,
        marquee: cs('.marquee__track').animationName,
        project: cs('.project.pop').animationName,
        tilt: cs('[data-tilt]').transform,
        bar: document.querySelector('.hero__bar') ? cs('.hero__bar').display : 'none',
      }
    })
    expect(state).toEqual({ aurora: 'none', words: 'none', marquee: 'none', project: 'none', tilt: 'none', bar: 'none' })

    await page.goto('/proyectos/se7en/')
    await ready(page)
    await expect(page.locator('.count__anim').first()).toBeHidden()
    await expect(page.locator('.count__real').first()).toHaveCSS('opacity', '1')
  })
})

test.describe('Móvil: teléfono del hero, deslizar y tocar', () => {
  test.beforeEach(async ({ page: _page }, info) => {
    test.skip(info.project.name !== 'mobile', 'Solo en móvil')
  })

  // Playwright no trae gesto de arrastre táctil: se emiten los dos eventos de puntero que recibe el hero.
  const swipe = (page: Page, dx: number) =>
    page.locator('.hero__stage').evaluate((el, dx) => {
      const r = el.getBoundingClientRect()
      const x = r.left + r.width / 2
      const y = r.top + r.height / 2
      const init = { pointerType: 'touch', isPrimary: true, bubbles: true, clientY: y }
      el.dispatchEvent(new PointerEvent('pointerdown', { ...init, clientX: x }))
      el.dispatchEvent(new PointerEvent('pointerup', { ...init, clientX: x + dx }))
    }, dx)

  test('el teléfono se ve bajo los botones y un deslizamiento cambia de escena y detiene la rotación', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    await expect(page.locator('.hero__phone')).toBeVisible()
    const active = page.locator('.hero__screens button[aria-pressed="true"]')
    await expect(active).toHaveText('CrossList')

    await swipe(page, -90) // hacia la izquierda: proyecto siguiente
    await expect(active).toHaveText('Se7en Antequera')
    await swipe(page, 90) // hacia la derecha: proyecto anterior
    await expect(active).toHaveText('CrossList')
    await swipe(page, 10) // un gesto corto no hace nada
    await expect(active).toHaveText('CrossList')
    await expect(page.locator('.hero__bar')).toHaveCount(0)
  })

  test('los principios son un carrusel con imán y su barra avanza al deslizar', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    for (const [list, box] of [['.principles', '.principles__box']]) {
      const info = await page.locator(list).evaluate((el) => ({
        overflows: el.scrollWidth > el.clientWidth,
        snap: getComputedStyle(el).scrollSnapType,
      }))
      expect(info.overflows, `${list} desborda de lado`).toBe(true)
      expect(info.snap, `${list} con imán`).toContain('x')

      await page.locator(list).evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }))
      await expect
        .poll(() => page.locator(box).evaluate((el) => Number(el.style.getPropertyValue('--p'))), { message: `${list}: progreso` })
        .toBeGreaterThan(0.95)
    }
  })

  test('el botón suelta una onda al tocarlo y la retira al terminar', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    // Se mide en un botón que no navega: la pestaña «JfooD» del teléfono.
    const tab = page.locator('.hero__screens').getByRole('button', { name: 'JfooD', exact: true })
    await tab.scrollIntoViewIfNeeded()
    const box = (await tab.boundingBox())!
    await page.touchscreen.tap(box.x + box.width * 0.3, box.y + box.height / 2)
    await expect(tab).toHaveAttribute('data-press', '')
    expect(await tab.evaluate((n) => n.style.getPropertyValue('--tx'))).not.toBe('')
    await expect(tab).not.toHaveAttribute('data-press', '', { timeout: 3000 })
  })
})

test.describe('Móvil con «reducir movimiento»: sin onda al tocar', () => {
  test.use({ reducedMotion: 'reduce' })

  test('no se escribe ninguna onda', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'Solo en móvil')
    await page.goto('/')
    await ready(page)
    const tab = page.locator('.hero__screens').getByRole('button', { name: 'JfooD', exact: true })
    await tab.scrollIntoViewIfNeeded()
    const box = (await tab.boundingBox())!
    await page.touchscreen.tap(box.x + box.width * 0.3, box.y + box.height / 2)
    await expect(tab).not.toHaveAttribute('data-press', '')
  })
})
