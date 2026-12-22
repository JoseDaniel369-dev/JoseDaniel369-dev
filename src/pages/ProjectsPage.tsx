import { useState } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { projectsByDate, type Project } from '../data/projects'
import { ProjectCard } from '../components/ProjectCard'
import { SectionHead } from '../components/SectionHead'
import './ProjectsPage.css'

const filters = {
  all: () => true,
  web: (p: Project) => p.category === 'web',
  app: (p: Project) => p.category === 'app',
  client: (p: Project) => p.kind === 'client',
}
type Filter = keyof typeof filters

// Un filtro sin proyectos no se ofrece.
const available = (Object.keys(filters) as Filter[]).filter((f) => projectsByDate.some(filters[f]))

/**
 * Todos los proyectos, del más reciente al más antiguo. Están siempre en el HTML (los que no pasan el filtro llevan
 * `hidden`): se leen sin JavaScript y los buscadores los indexan.
 */
export function ProjectsPage() {
  const { t } = useI18n()
  const p = t.projectsPage
  const [filter, setFilter] = useState<Filter>('all')
  const count = projectsByDate.filter(filters[filter]).length

  return (
    <section className="section plist" aria-labelledby="plist-title">
      <div className="wrap">
        <SectionHead as="h1" eyebrow={t.projects.eyebrow} title={p.title} lead={p.lead} id="plist-title" />

        <div className="plist__bar">
          <div className="plist__filters" role="group" aria-label={p.filterLabel}>
            {available.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {p.filters[f]}
              </button>
            ))}
          </div>
          <p className="plist__count" role="status">
            {count} {count === 1 ? p.one : p.many}
          </p>
        </div>

        <ul className="plist__items">
          {projectsByDate.map((pr) => (
            <li key={pr.id} hidden={!filters[filter](pr)}>
              <ProjectCard project={pr} variant="full" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
