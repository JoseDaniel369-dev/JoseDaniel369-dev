import { useEffect, type RefObject } from 'react'

/**
 * Progreso (0–1) del scroll horizontal de un carrusel: lo escribe como --p en el elemento padre del carrusel, donde el
 * CSS lo usa para llenar la barra de progreso. Un solo oyente pasivo, con requestAnimationFrame. En el servidor, y si
 * el carrusel no desborda (escritorio), no hace nada.
 *
 * Con `focusable`, mientras el carrusel desborda se le da `tabindex="0"` para que quien usa teclado pueda desplazarlo con
 * las flechas aunque dentro no haya enlaces (axe: scrollable-region-focusable). Si no desborda, no hay parada de tabulador.
 */
export function useSnapProgress(track: RefObject<HTMLElement | null>, focusable = false) {
  useEffect(() => {
    const el = track.current
    const box = el?.parentElement
    if (!el || !box) return

    let frame = 0
    const update = () => {
      frame = 0
      const max = el.scrollWidth - el.clientWidth
      box.style.setProperty('--p', max > 0 ? Math.min(1, el.scrollLeft / max).toFixed(3) : '0')
      if (focusable) {
        if (max > 0) el.tabIndex = 0
        else el.removeAttribute('tabindex')
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    el.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      el.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [track, focusable])
}
