import { FileDown } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { profile } from '../data/profile'
import { Avatar } from './Avatar'
import { SectionHead } from './SectionHead'
import './Principles.css'

/** Sobre mí: quién soy, a la izquierda, y cómo trabajo, a la derecha, en una lista sencilla. */
export function Principles() {
  const { t } = useI18n()
  const a = t.about

  return (
    <section className="section" id="sobre-mi" aria-labelledby="about-title">
      <div className="wrap approach">
        <div className="approach__head">
          <SectionHead eyebrow={a.eyebrow} title={a.title} lead={a.lead} id="about-title" />
          <div className="about">
            <span className="about__avatar" data-tilt>
              <Avatar alt={t.hero.photoAlt} size={88} />
            </span>
            <p>{a.bio}</p>
            {profile.cv && (
              <a className="btn btn--outline" href={profile.cv} download>
                <FileDown size={18} aria-hidden="true" />
                {t.contact.cv}
              </a>
            )}
          </div>
        </div>
        <ul className="principles">
          {a.items.map((it) => (
            <li key={it.t}>
              <h3>{it.t}</h3>
              <p>{it.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
