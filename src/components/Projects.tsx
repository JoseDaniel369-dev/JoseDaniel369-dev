import { useRef, type CSSProperties, type FocusEvent } from 'react'
import { useSnapProgress } from '../hooks/useSnapProgress'
import { Download, Globe } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { profile } from '../data/profile'
import { projects, type Project } from '../data/projects'
import { caseTitleVT } from '../lib/viewTransition'
import { BrowserFrame } from './BrowserFrame'
import { GithubIcon } from './BrandIcons'
import { Count } from './Count'
import { Phone } from './Phone'
import { SectionHead } from './SectionHead'
import { Shot } from './Shot'
import { Screen } from './screens/Screens'
import './Projects.css'

/** Imagen de una tarjeta destacada: captura real de la web de un cliente, o maqueta ilustrativa de la app. */
function Visual({ project }: { project: Project }) {
  const { t } = useI18n()

  if (project.art === 'shot') {
    return (
      <div className="project__visual" data-tilt>
        <BrowserFrame url={new URL(profile.se7en.siteUrl).host}>
          <Shot
            project="se7en"
            name="home"
            kind="desktop"
            alt={t.projects.shotAlt}
            sizes="(min-width: 1200px) 560px, (min-width: 900px) 46vw, 60vw"
          />
        </BrowserFrame>
        <ul className="project__scores" aria-label={`${t.se7en.lighthouseTitle}: ${t.se7en.lighthouseNote}`}>
          {[
            [96, t.se7en.perf],
            [100, t.se7en.a11y],
            [100, t.se7en.bp],
          ].map(([v, label]) => (
            <li key={label}>
              <b>
                <Count to={v as number} />
              </b>{' '}
              {label}
            </li>
          ))}
        </ul>
        <p className="project__caption">{t.hero.captionReal}</p>
      </div>
    )
  }

  if (project.art === 'app') {
    return (
      <div className="project__visual project__visual--phone" data-tilt>
        <Phone>
          <Shot
            project="crosslist"
            name="objetivo"
            kind="mobile"
            alt={t.projects.crosslistShotAlt}
            sizes="(min-width: 900px) 280px, 60vw"
          />
        </Phone>
        <p className="project__caption">{t.projects.crosslistCaption}</p>
      </div>
    )
  }

  return (
    <div className="project__visual project__visual--phone" data-tilt>
      <Phone label={t.projects.mockLabel}>
        <Screen id="diary" />
      </Phone>
      <p className="project__caption">{t.project.mockCaption}</p>
    </div>
  )
}

export function Projects() {
  const { t, href } = useI18n()
  const p = t.projects
  const scroller = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  // Barra de progreso del carrusel de móvil (< 900 px).
  useSnapProgress(track)

  /**
   * En escritorio los proyectos van en una pista horizontal que avanza al hacer scroll (ver Projects.css). Un panel
   * fuera de pantalla sigue recibiendo el foco del teclado, así que al enfocar un enlace se lleva la página a la
   * posición de su panel; si no, el foco quedaría en algo que no se ve. En el apilado (móvil) no hace nada.
   */
  function followFocus(e: FocusEvent<HTMLElement>) {
    const box = scroller.current
    const pin = box?.firstElementChild as HTMLElement | null
    const track = pin?.firstElementChild as HTMLElement | null
    const panel = (e.target as HTMLElement).closest<HTMLElement>('.project')
    if (!box || !pin || !track || !panel || getComputedStyle(track).animationName === 'none') return
    const travel = track.offsetWidth - pin.clientWidth
    if (travel <= 0) return
    const progress = Math.min(1, Math.max(0, (panel.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft)) / travel))
    const start = box.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(pin).top)
    window.scrollTo({ top: start + progress * (box.offsetHeight - pin.offsetHeight), behavior: 'instant' })
  }

  return (
    <section className="section" id="proyectos" aria-labelledby="projects-title">
      <div className="wrap">
        <SectionHead eyebrow={p.eyebrow} title={p.title} lead={p.lead} id="projects-title" />
      </div>

      <div className="hscroll" ref={scroller} style={{ '--n': projects.length } as CSSProperties} onFocus={followFocus}>
        <div className="hscroll__pin">
          <ul className="projects" ref={track}>
            {projects.map((pr, i) => {
              const info = p.items[pr.id]
              return (
                <li key={pr.id} className={`project${pr.featured ? ' project--featured' : ''}${i % 2 ? ' project--flip' : ''}`}>
                  <article className="project__card card">
                    {pr.featured && <Visual project={pr} />}

                    <div className="project__text">
                      <div className="project__badges">
                        <span className={`chip ${pr.kind === 'client' ? 'chip--solid' : 'chip--outline'}`}>
                          {pr.kind === 'client' ? p.badges.client : p.badges.own}
                        </span>
                        <span className="chip">{info.kind}</span>
                        {pr.oss && <span className="chip chip--mint">{p.badges.oss}</span>}
                        {pr.preview && <span className="chip chip--amber">{p.badges.preview}</span>}
                      </div>

                      <h3 style={pr.casePage ? caseTitleVT(pr.casePage) : undefined}>{info.name}</h3>
                      <p className="project__summary">{info.summary}</p>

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

                      <div className="project__cta">
                        {pr.casePage && (
                          <a className="btn btn--primary" href={href(pr.casePage)}>
                            {p.caseStudy}
                          </a>
                        )}
                        {pr.site && (
                          <a className="btn btn--outline" href={pr.site} target="_blank" rel="noreferrer">
                            <Globe size={18} aria-hidden="true" />
                            {p.site}
                          </a>
                        )}
                        {pr.repo && (
                          <a className="btn btn--outline" href={pr.repo} target="_blank" rel="noreferrer">
                            <GithubIcon size={18} />
                            {p.code}
                          </a>
                        )}
                        {pr.release && (
                          <a className="btn btn--outline" href={pr.release} target="_blank" rel="noreferrer">
                            <Download size={18} aria-hidden="true" />
                            {p.download}
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>

          <div className="hscroll__progress" aria-hidden="true">
            <i />
          </div>
        </div>
      </div>
    </section>
  )
}
