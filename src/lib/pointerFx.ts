/**
 * Efectos que siguen al ratón, con un solo oyente para toda la página:
 *  - `[data-tilt]` se inclina hacia donde apunta el puntero (escribe --rx y --ry).
 *  - `[data-magnetic]` se acerca al cursor mientras está encima (escribe --mx y --my).
 * El movimiento en sí lo hace el CSS (fx.css y tokens.css); aquí solo se miden posiciones. No hace nada con pantallas
 * táctiles ni con «reducir movimiento», y las variables se borran al salir el puntero.
 */
export function startPointerFx(): () => void {
  if (
    typeof matchMedia === 'undefined' ||
    !matchMedia('(hover: hover) and (pointer: fine)').matches ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return () => {}
  }

  let tilt: HTMLElement | null = null
  let magnet: HTMLElement | null = null
  // Desplazamiento que lleva puesto el imán: hay que restarlo para medir su centro «de reposo» y que el botón no
  // tiemble al moverse bajo un puntero quieto.
  let pulled = { x: 0, y: 0 }
  let last: PointerEvent | null = null
  let frame = 0

  const clear = (el: HTMLElement | null, ...props: string[]) => el?.style && props.forEach((p) => el.style.removeProperty(p))

  const apply = () => {
    frame = 0
    const e = last
    if (!e) return
    const target = e.target instanceof Element ? e.target : null
    const nextTilt = target?.closest<HTMLElement>('[data-tilt]') ?? null
    const nextMagnet = target?.closest<HTMLElement>('[data-magnetic]') ?? null

    if (tilt !== nextTilt) {
      clear(tilt, '--rx', '--ry')
      tilt = nextTilt
    }
    if (magnet !== nextMagnet) {
      clear(magnet, '--mx', '--my')
      magnet = nextMagnet
      pulled = { x: 0, y: 0 }
    }

    if (tilt) {
      const r = tilt.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      tilt.style.setProperty('--ry', `${(px * 14).toFixed(2)}deg`)
      tilt.style.setProperty('--rx', `${(-py * 10).toFixed(2)}deg`)
    }

    if (magnet) {
      const r = magnet.getBoundingClientRect()
      const cx = r.left + r.width / 2 - pulled.x
      const cy = r.top + r.height / 2 - pulled.y
      pulled = { x: (e.clientX - cx) * 0.18, y: (e.clientY - cy) * 0.18 }
      magnet.style.setProperty('--mx', `${pulled.x.toFixed(1)}px`)
      magnet.style.setProperty('--my', `${pulled.y.toFixed(1)}px`)
    }
  }

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    last = e
    if (!frame) frame = requestAnimationFrame(apply)
  }

  const onLeave = () => {
    last = null
    clear(tilt, '--rx', '--ry')
    clear(magnet, '--mx', '--my')
    tilt = null
    magnet = null
    pulled = { x: 0, y: 0 }
  }

  document.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('mouseleave', onLeave)
  return () => {
    document.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('mouseleave', onLeave)
    if (frame) cancelAnimationFrame(frame)
    onLeave()
  }
}
