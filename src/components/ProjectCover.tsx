import type { CSSProperties } from 'react'
import { useI18n } from '../i18n/I18nContext'
import type { Project } from '../data/projects'
import { useAfterLoad } from '../hooks/useAfterLoad'
import { BrowserFrame } from './BrowserFrame'
import { Phone } from './Phone'
import { Shot } from './Shot'
import { Screen } from './screens/Screens'
import './ProjectCover.css'

interface Props {
  project: Project
  /** En la portada de la web, las capturas se piden cuando la página ya ha cargado (ver useAfterLoad). */
  defer?: boolean
}

/**
 * Portada de un proyecto: sus pantallas sobre un escenario de su color de marca. Se adapta a lo que haya en los datos:
 * dos móviles, un móvil, un navegador con un móvil delante, o una maqueta ilustrativa.
 */
export function ProjectCover({ project, defer = false }: Props) {
  const { t } = useI18n()
  const loaded = useAfterLoad()
  const show = !defer || loaded
  const { cover, id } = project
  if (!cover) return null
  const info = t.projects.items[id]

  if ('screen' in cover) {
    return (
      <div className="cover cover--mock">
        <div className="cover__device">
          <Phone label={info.shots[cover.screen]}>
            <Screen id={cover.screen} />
          </Phone>
        </div>
      </div>
    )
  }

  const phones = cover.phones.slice(0, cover.desktop ? 1 : 2)
  return (
    <div className={`cover cover--${cover.desktop ? 'desktop' : phones.length > 1 ? 'duo' : 'solo'}`}>
      {cover.desktop && (
        <div className="cover__browser">
          <BrowserFrame url={project.site ? new URL(project.site).host : info.name}>
            {show && (
              <Shot
                project={id}
                name={cover.desktop}
                kind="desktop"
                alt={info.shots.desktop}
                sizes="(min-width: 900px) 600px, 60vw"
              />
            )}
          </BrowserFrame>
        </div>
      )}
      {phones.map((name, i) => (
        <div key={name} className="cover__device" style={{ '--i': i } as CSSProperties}>
          <Phone>
            {show && <Shot project={id} name={name} kind="mobile" alt={info.shots[name]} sizes="(min-width: 900px) 280px, 45vw" />}
          </Phone>
        </div>
      ))}
    </div>
  )
}
