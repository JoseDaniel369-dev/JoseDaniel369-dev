import type { CSSProperties } from 'react'

/**
 * Cifra que cuenta de 0 al valor cuando llega a la pantalla (el contador es CSS: ver «Cifras que cuentan» en fx.css).
 * El número real va siempre en el texto, así que buscadores, lectores de pantalla y navegadores sin soporte lo ven
 * tal cual. El contador animado es solo decoración (`aria-hidden`).
 */
export function Count({ to }: { to: number }) {
  return (
    <span className="count">
      <span className="count__real">{to}</span>
      <span className="count__anim" aria-hidden="true" style={{ '--n': to } as CSSProperties} />
    </span>
  )
}
