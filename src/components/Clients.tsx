import { useRef, useState, type KeyboardEvent } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { QuoteLink } from './QuoteLink'
import { SectionHead } from './SectionHead'
import './Clients.css'

/**
 * Para quién trabajo: cada público tiene necesidades distintas, así que se elige el propio («Soy…») y el mensaje cambia.
 * Los tres mensajes están siempre en el HTML (los que no se ven llevan `hidden`), así que se leen sin JavaScript y
 * los buscadores los indexan.
 */
export function Clients() {
  const { t } = useI18n()
  const c = t.clients
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  /** Teclado de una lista de pestañas: flechas, Inicio y Fin mueven la selección. */
  function onKeyDown(e: KeyboardEvent, i: number) {
    const last = c.items.length - 1
    let next: number | null = null
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = i === last ? 0 : i + 1
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = i === 0 ? last : i - 1
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = last
    if (next === null) return
    e.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <section className="section band--albero" id="clientes" aria-labelledby="clients-title">
      <div className="wrap">
        <SectionHead eyebrow={c.eyebrow} title={c.title} id="clients-title" />

        <div className="clients">
          <div className="clients__pick">
            <p className="clients__ask" id="clients-ask">
              {c.pick}
            </p>
            <div className="clients__tabs" role="tablist" aria-labelledby="clients-ask" aria-orientation="vertical">
              {c.items.map((it, i) => (
                <button
                  key={it.t}
                  ref={(el) => {
                    tabs.current[i] = el
                  }}
                  type="button"
                  role="tab"
                  id={`client-tab-${i}`}
                  aria-selected={active === i}
                  aria-controls={`client-panel-${i}`}
                  tabIndex={active === i ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                >
                  {it.t}
                </button>
              ))}
            </div>
          </div>

          <div className="clients__panels">
            {c.items.map((it, i) => (
              <div
                key={it.t}
                className="client"
                role="tabpanel"
                id={`client-panel-${i}`}
                aria-labelledby={`client-tab-${i}`}
                hidden={active !== i}
              >
                <p>{it.d}</p>
                <QuoteLink className="btn btn--primary btn--lg" preset={{ type: it.type }} data-magnetic>
                  {it.cta}
                </QuoteLink>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
