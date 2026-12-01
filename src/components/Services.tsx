import { useI18n } from '../i18n/I18nContext'
import { QuoteLink } from './QuoteLink'
import { SectionHead } from './SectionHead'
import { ServiceDemo } from './ServiceDemos'
import './Services.css'

/** Lo que vendo, ordenado como lo compra un cliente: qué problema resuelve, para quién y qué entrega. */
export function Services() {
  const { t, href } = useI18n()
  const s = t.services

  return (
    <section className="section band--noche" id="servicios" aria-labelledby="services-title">
      <div className="wrap">
        <SectionHead eyebrow={s.eyebrow} title={s.title} lead={s.lead} id="services-title" />

        <ul className="services">
          {s.items.map((it) => (
            <li key={it.id} className="pop">
              <article className="service card" data-tilt>
                <ServiceDemo id={it.id} />
                <h3>{it.t}</h3>

                <dl className="service__facts">
                  <div>
                    <dt>{s.problemLabel}</dt>
                    <dd>{it.problem}</dd>
                  </div>
                  <div>
                    <dt>{s.forLabel}</dt>
                    <dd>{it.who}</dd>
                  </div>
                </dl>

                <div className="service__inc">
                  <p className="service__label">{s.includesLabel}</p>
                  <ul>
                    {it.includes.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>

                <p className="service__proof">
                  {s.proofLabel} <a href={href(it.proof.page)}>{it.proof.label}</a>
                </p>

                <QuoteLink className="btn btn--outline" preset={{ type: it.type }}>
                  {s.cta}
                </QuoteLink>
              </article>
            </li>
          ))}
        </ul>

        <div className="extras">
          <article className="extra card">
            <div>
              <h3>{s.maintenance.t}</h3>
              <p>{s.maintenance.d}</p>
            </div>
            <QuoteLink className="btn btn--outline" preset={{ type: s.maintenance.type }}>
              {s.maintenance.cta}
            </QuoteLink>
          </article>

          <article className="assess">
            <h3>{s.assessment.t}</h3>
            <p>{s.assessment.d}</p>
            <ul>
              {s.assessment.includes.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="assess__not">{s.assessment.not}</p>
            <QuoteLink className="btn assess__btn" preset={{ intent: 'call' }} data-magnetic>
              {s.assessment.cta}
            </QuoteLink>
          </article>
        </div>
      </div>
    </section>
  )
}
