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
      <div className="wrap">
        <SectionHead eyebrow={w.eyebrow} title={w.title} lead={w.lead} id="why-title" />

        <ul className="why">
          {w.items.map((it) => (
            <li key={it.id} className="why__item reveal">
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

        <div className="why__cta reveal">
          <div>
            <h3>{w.cta.title}</h3>
            <p>{w.cta.text}</p>
          </div>
          <div className="why__btns">
            <QuoteLink className="btn why__primary" preset={{ type: 'web' }}>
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
