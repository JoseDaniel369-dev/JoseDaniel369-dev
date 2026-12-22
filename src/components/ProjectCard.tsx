import type { CSSProperties } from 'react'
import { ArrowRight, Download, Globe } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { inkOn, type Project } from '../data/projects'
import { caseTitleVT } from '../lib/viewTransition'
import { GithubIcon } from './BrandIcons'
import { ProjectCover } from './ProjectCover'
import './Projects.css'

interface Props {
  project: Project
  /** `lead` = el más reciente, a todo el ancho; `card` = portada y una frase; `full` = ficha completa de /proyectos/. */
  variant: 'lead' | 'card' | 'full'
}

export function ProjectCard({ project: pr, variant }: Props) {
  const { t, href } = useI18n()
  const p = t.projects
  const info = p.items[pr.id]
  const meta = [info.kind, pr.kind === 'client' ? p.badges.client : p.badges.own, pr.date.slice(0, 4)]
  const caseHref = pr.casePage && href(pr.casePage)
  // Destino de la tarjeta entera: su caso o, si no tiene, lo que haya publicado.
  const target = caseHref ?? pr.site ?? pr.repo
  const external = !caseHref && target ? { target: '_blank', rel: 'noreferrer' } : {}
  const brand = pr.accent ? ({ '--brand': pr.accent, '--brand-ink': inkOn(pr.accent) } as CSSProperties) : undefined

  // En /proyectos/ las fichas cuelgan del h1; en la portada, del h2 de la sección.
  const Name = variant === 'full' ? 'h2' : 'h3'

  const links = (
    <div className="project__cta">
      {caseHref && (
        <a className="btn btn--primary" href={caseHref}>
          {p.caseStudy}
          <span className="sr-only">: {info.name}</span>
        </a>
      )}
      {pr.site && (
        <a className="btn btn--outline" href={pr.site} target="_blank" rel="noreferrer">
          <Globe size={18} aria-hidden="true" />
          {pr.category === 'app' ? p.app : p.site}
          <span className="sr-only">: {info.name}</span>
        </a>
      )}
      {variant === 'full' && pr.repo && (
        <a className="btn btn--outline" href={pr.repo} target="_blank" rel="noreferrer">
          <GithubIcon size={18} />
          {p.code}
          <span className="sr-only">: {info.name}</span>
        </a>
      )}
      {pr.release && (
        <a className="btn btn--outline" href={pr.release} target="_blank" rel="noreferrer">
          <Download size={18} aria-hidden="true" />
          {p.download}
          <span className="sr-only">: {info.name}</span>
        </a>
      )}
    </div>
  )

  return (
    <article className={`project__card project__card--${variant}`} style={brand}>
      {pr.cover && (
        <div className="project__stage">
          <ProjectCover project={pr} defer={variant !== 'full'} />
        </div>
      )}

      {variant === 'lead' && <span className="project__flag">{p.latest}</span>}

      <div className="project__text">
        <Name className="project__name" style={pr.casePage ? caseTitleVT(pr.casePage) : undefined}>
          {variant === 'card' && target ? (
            <a className="project__link" href={target} {...external}>
              {info.name}
              <ArrowRight aria-hidden="true" />
            </a>
          ) : (
            info.name
          )}
        </Name>
        <p className="project__meta">
          {meta.join(' · ')}
          {pr.preview && ` · ${p.badges.preview}`}
          {pr.oss && variant !== 'card' && ` · ${p.badges.oss}`}
        </p>
        <p className="project__summary">{variant === 'full' ? info.summary : info.short}</p>
        {pr.cover && 'screen' in pr.cover && <p className="project__caption">{info.caption}</p>}

        {variant === 'full' && (
          <>
            <dl className="project__facts">
              <div>
                <dt>{p.goalLabel}</dt>
                <dd>{info.goal}</dd>
              </div>
              <div>
                <dt>{p.roleLabel}</dt>
                <dd>{info.role}</dd>
              </div>
            </dl>
            <ul className="project__tech" aria-label={p.techLabel}>
              {pr.tech.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </>
        )}
        {variant !== 'card' && links}
      </div>
    </article>
  )
}
