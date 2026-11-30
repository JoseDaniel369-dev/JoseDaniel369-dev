import { useI18n } from '../i18n/I18nContext'
import { QuoteLink } from './QuoteLink'
import { SectionHead } from './SectionHead'
import './Clients.css'

/** Para quién trabajo: cada público tiene necesidades distintas, así que cada uno tiene su propio mensaje. */
export function Clients() {
  const { t } = useI18n()
  const c = t.clients

  return (
    <section className="section" id="clientes" aria-labelledby="clients-title">
      <div className="wrap">
        <SectionHead eyebrow={c.eyebrow} title={c.title} id="clients-title" />

        <ul className="clients">
          {c.items.map((it) => (
            <li key={it.t} className="client reveal">
              <h3>{it.t}</h3>
              <p>{it.d}</p>
              <QuoteLink className="client__link" preset={{ type: it.type }}>
                {it.cta}
              </QuoteLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
