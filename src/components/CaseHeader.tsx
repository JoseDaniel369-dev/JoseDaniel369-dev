import type { ReactNode } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { caseTitleVT } from '../lib/viewTransition'
import type { IndexablePage } from '../routes'
import { SectionHead } from './SectionHead'
import './Case.css'

interface Props {
  /** Caso de estudio al que pertenece: da nombre a la transición del título entre páginas. */
  project: Extract<IndexablePage, 'se7en' | 'jfood'>
  id: string
  chip: string
  title: string
  tagline: string
  body: string
  /** Ficha del proyecto: tipo, mi papel, estado y tecnologías. */
  facts: { label: string; value: ReactNode }[]
  /** Botones de la cabecera: ver la web, ver el código… */
  actions: ReactNode
  note?: string
}

/** Cabecera común de los casos de estudio: migas, título, ficha del proyecto y enlaces. */
export function CaseHeader({ project, id, chip, title, tagline, body, facts, actions, note }: Props) {
  const { t, href, sec } = useI18n()

  return (
    <header className="case__head">
      <nav aria-label={t.caseCta.crumbProjects}>
        <ol className="crumbs">
          <li>
            <a href={href('home')}>{t.caseCta.crumbHome}</a>
          </li>
          <li>
            <a href={sec('proyectos')}>{t.caseCta.crumbProjects}</a>
          </li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>

      <SectionHead as="h1" eyebrow={chip} title={title} lead={tagline} id={id} titleStyle={caseTitleVT(project)} />

      <p className="case__body">{body}</p>

      <dl className="case__facts">
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>

      <div className="case__cta">{actions}</div>
      {note && <p className="case__note">{note}</p>}
    </header>
  )
}
