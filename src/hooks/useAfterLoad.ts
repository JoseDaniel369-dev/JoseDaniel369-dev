import { useEffect, useState } from 'react'

/**
 * `true` cuando ya se pueden pedir las capturas de la portada. En móvil espera a que la página termine de cargar y el
 * navegador esté inactivo: si se piden durante el primer pintado compiten con las fuentes y retrasan el LCP. En
 * pantallas anchas, donde el teléfono del hero se ve al cargar, es en cuanto hidrata.
 */
export function useAfterLoad(): boolean {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (matchMedia('(min-width: 960px)').matches) {
      setReady(true)
      return
    }
    const arm = () => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(() => setReady(true))
      else setTimeout(() => setReady(true), 300)
    }
    if (document.readyState === 'complete') {
      arm()
      return
    }
    window.addEventListener('load', arm, { once: true })
    return () => window.removeEventListener('load', arm)
  }, [])
  return ready
}
