import { useI18n } from '../i18n/I18nContext'
import { QuoteLink } from './QuoteLink'
import { SectionHead } from './SectionHead'
import './WhyWeb.css'

/** Por qué un negocio necesita una web: motivos en lenguaje llano, un ejemplo real de cada uno y una llamada a la acción. */
export function WhyWeb() {
  const { t, href } = useI18n()
  const w = t.why

  return (
    <section className="section" id="por-que-una-web" aria-labelledby="why-title">
      {/* En escritorio el título se queda fijo mientras se leen los motivos, que se iluminan al cruzar el centro. */}
      <div className="wrap why">
        <div className="why__intro">
          <SectionHead eyebrow={w.eyebrow} title={w.title} lead={w.lead} id="why-title" />
        </div>

        <ul className="why__list">
          {w.items.map((it) => (
            <li key={it.id} className="why__item">
              <h3>{it.t}</h3>
              <p>{it.d}</p>
              <p className="why__example">
                <b>{w.practiceLabel}</b>
                {it.example}
                {it.id === 'convert' && (
                  <>
                    {' '}
                    <a href={href('se7en')}>{w.seeCase}</a>
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="wrap">
        <div className="why__cta band--accion">
          <div>
            <h3>{w.cta.title}</h3>
            <p>{w.cta.text}</p>
          </div>
          <div className="why__btns">
            <QuoteLink className="btn why__primary" preset={{ type: 'web' }} data-magnetic>
              {w.cta.primary}
            </QuoteLink>
            <a className="btn why__secondary" href={href('se7en')}>
              {w.cta.secondary}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
