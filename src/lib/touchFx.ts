/**
 * Onda al tocar: con el dedo (o el lápiz) sobre un botón, pestaña o enlace de la hoja del menú, escribe en él el punto
 * de contacto (--tx/--ty) y le pone data-press; el CSS (fx.css, «Respuesta al tacto») dibuja una onda que crece desde
 * ese punto y la animación, al terminar, quita el atributo. Un solo oyente para toda la página.
 * No hace nada con ratón, en pantallas con hover ni con «reducir movimiento».
 */
const TARGETS = '.btn, .hero__screens button, .clients__tabs button, .tchip span, .seg__opt span, .sheet a, .icon-btn'

export function startTouchFx(): () => void {
  if (
    typeof matchMedia === 'undefined' ||
    !matchMedia('(hover: none)').matches ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return () => {}
  }

  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>(TARGETS) : null
    if (!el || (el as HTMLButtonElement).disabled) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--tx', `${(e.clientX - r.left).toFixed(0)}px`)
    el.style.setProperty('--ty', `${(e.clientY - r.top).toFixed(0)}px`)
    // Quitar y volver a poner el atributo reinicia la onda si se toca varias veces seguidas.
    el.removeAttribute('data-press')
    void el.offsetWidth
    el.setAttribute('data-press', '')
  }

  const onEnd = (e: AnimationEvent) => {
    if (e.animationName === 'press-wave' && e.target instanceof HTMLElement) e.target.removeAttribute('data-press')
  }

  document.addEventListener('pointerdown', onDown, { passive: true })
  document.addEventListener('animationend', onEnd)
  return () => {
    document.removeEventListener('pointerdown', onDown)
    document.removeEventListener('animationend', onEnd)
  }
}
