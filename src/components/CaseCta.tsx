import { ArrowRight } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { nextCase } from '../data/projects'
import type { BriefPreset } from '../lib/brief'
import { caseTitleVT } from '../lib/viewTransition'
import type { CasePage } from '../routes'
import { QuoteLink } from './QuoteLink'
import './Case.css'

interface Props {
  /** Qué rellenar en el formulario al pedir algo parecido. */
  preset: BriefPreset
  /** Caso que se está leyendo: el siguiente sale del orden por fecha. */
  current: CasePage
  /** Texto del botón principal, propio de cada caso («Quiero una web así»…). */
  cta: string
}

/** Cierre de cada caso: invita a pedir algo parecido y lleva al otro caso. */
export function CaseCta({ preset, current, cta }: Props) {
  const { t, href } = useI18n()
  const c = t.caseCta
  const next = nextCase(current)

  return (
    <section className="section casecta" aria-labelledby="casecta-title">
      <div className="wrap">
        <div className="casecta__card band--accion">
          <h2 id="casecta-title">{c.title}</h2>
          <p>{c.text}</p>
          <div className="casecta__btns">
            <QuoteLink className="btn btn--primary btn--lg" preset={preset} data-magnetic>
              {cta}
            </QuoteLink>
            <a className="btn btn--outline btn--lg" href={href('projects')}>
              {c.all}
            </a>
          </div>
        </div>

        <a className="casecta__next" href={href(next)}>
          <span>{c.nextLabel}</span>
          <strong style={caseTitleVT(next)}>{t.projects.items[next].name}</strong>
          <ArrowRight size={20} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
