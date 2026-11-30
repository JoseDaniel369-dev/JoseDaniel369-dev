import { useI18n } from '../i18n/I18nContext'
import { stackApps } from '../data/stack'
import './Marquee.css'

const half = Math.ceil(stackApps.length / 2)
const rows = [stackApps.slice(0, half), stackApps.slice(half)]

/**
 * Dos filas de tecnologías que corren en sentidos opuestos sobre una banda inclinada. Cada fila se pinta dos veces
 * para que el bucle sea continuo; la copia está oculta a los lectores de pantalla. Con «reducir movimiento» no corre
 * nada: las filas se quedan quietas, sin copia y partidas en líneas.
 *
 * El trazo de cada icono es largo y la fila se repite, así que se define una sola vez (<defs>) y las filas lo
 * enlazan con <use>: el HTML prerenderizado pesa decenas de KB menos y el primer pintado llega antes.
 */
export function Marquee() {
  const { t } = useI18n()

  return (
    <section className="marquee-wrap" aria-label={t.marquee.label}>
      <svg className="marquee__defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          {stackApps.map((a) => (
            <path key={a.id} id={`mq-${a.id}`} d={a.icon.path} />
          ))}
        </defs>
      </svg>

      <div className="marquee band--cobalto">
        {rows.map((row, r) => (
          <ul key={r} className={`marquee__track marquee__track--${r ? 'back' : 'fwd'}`}>
            {[...row, ...row].map((a, i) => (
              <li key={`${a.id}-${i}`} aria-hidden={i >= row.length || undefined}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <use href={`#mq-${a.id}`} />
                </svg>
                {t.stack.items[a.id].name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}
