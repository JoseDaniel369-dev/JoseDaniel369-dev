import { ArrowRight } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { homeProjects, projects } from '../data/projects'
import { ProjectCard } from './ProjectCard'
import { SectionHead } from './SectionHead'
import './Projects.css'

/**
 * Proyectos en la portada: el más reciente a todo el ancho y los cuatro siguientes en una rejilla. Todo sale de los
 * datos (src/data/projects.ts); el resto se ve en /proyectos/.
 */
export function Projects() {
  const { t, href } = useI18n()
  const p = t.projects
  const [latest, ...rest] = homeProjects

  return (
    <section className="section" id="proyectos" aria-labelledby="projects-title">
      <div className="wrap">
        <SectionHead eyebrow={p.eyebrow} title={p.title} lead={p.lead} id="projects-title" />

        <ul className="projects">
          <li className="project project--lead">
            <ProjectCard project={latest} variant="lead" />
          </li>
          {rest.map((pr) => (
            <li key={pr.id} className="project pop">
              <ProjectCard project={pr} variant="card" />
            </li>
          ))}
        </ul>

        <a className="btn btn--outline btn--lg projects__all" href={href('projects')}>
          {p.all} ({projects.length})
          <ArrowRight size={18} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
