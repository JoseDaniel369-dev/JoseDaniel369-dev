import { ArrowUpRight, Globe } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { profile } from '../data/profile'
import { projectById } from '../data/projects'
import { CaseCta } from '../components/CaseCta'
import { CaseHeader } from '../components/CaseHeader'
import { CrosslistNumbers } from '../components/CrosslistNumbers'
import { Phone } from '../components/Phone'
import { Shot } from '../components/Shot'
import '../components/Case.css'
import './CrosslistPage.css'

/** Caso de estudio de CrossList: una PWA offline-first en tiempo real, con capturas reales de la app. */
export function CrosslistPage() {
  const { t } = useI18n()
  const c = t.crosslist
  const tech = projectById('crosslist')?.tech ?? []

  return (
    <>
      <section className="case-hero band--noche" id="crosslist" aria-labelledby="crosslist-title">
        <div className="aurora" aria-hidden="true" />
        <div className="wrap">
          <CaseHeader
            project="crosslist"
            id="crosslist-title"
            chip={c.caseStudyChip}
            title={c.title}
            tagline={c.tagline}
            body={c.body}
            facts={[
              { label: c.facts.type, value: c.typeValue },
              { label: c.facts.role, value: c.roleValue },
              { label: c.facts.status, value: c.statusValue },
              {
                label: c.facts.stack,
                value: (
                  <ul className="project__tech" aria-label={c.facts.stack}>
                    {tech.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                ),
              },
            ]}
            actions={
              <>
                <a className="btn btn--ink" href={profile.crosslist.siteUrl} target="_blank" rel="noreferrer">
                  <Globe size={18} aria-hidden="true" />
                  {c.app}
                </a>
                <a className="btn btn--outline" href={profile.crosslist.repoUrl} target="_blank" rel="noreferrer">
                  {c.repo}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </>
            }
          />
        </div>
      </section>

      <div className="section case-band band--b">
        <div className="wrap">
          <div className="cs__block">
            <h2 className="cs__h">{c.numbersLabel}</h2>
            <CrosslistNumbers />
          </div>
        </div>
      </div>

      <div className="section case">
        <div className="wrap">
          <div className="cs__block">
            <h2 className="cs__h">{c.galleryTitle}</h2>
            <div className="clshots">
              <figure className="clshots__item" data-tilt>
                <Phone>
                  <Shot project="crosslist" name="objetivo" kind="mobile" alt={c.shots.target} sizes="280px" priority />
                </Phone>
                <figcaption>{c.captions.target}</figcaption>
              </figure>
              <figure className="clshots__item" data-tilt>
                <Phone>
                  <Shot project="crosslist" name="lista" kind="mobile" alt={c.shots.list} sizes="280px" />
                </Phone>
                <figcaption>{c.captions.list}</figcaption>
              </figure>
            </div>
            <p className="gallery__note">{c.galleryNote}</p>
          </div>

          <div className="cs__block">
            <h2 className="cs__h">{c.featuresTitle}</h2>
            <ul className="cs__grid">
              {c.features.map((f) => (
                <li key={f.id} className="card reveal">
                  <h3>{f.t}</h3>
                  <p>{f.d}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="cs__block">
            <h2 className="cs__h">{c.decisionsTitle}</h2>
            <p className="cs__lead">{c.decisionsLead}</p>
            <ul className="cs__grid">
              {c.decisions.map((d) => (
                <li key={d.t} className="card reveal">
                  <h3>{d.t}</h3>
                  <p>{d.d}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="cs__block">
            <h2 className="cs__h">{c.valueTitle}</h2>
            <ul className="value">
              {c.value.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <CaseCta preset={{ type: 'software' }} current="crosslist" cta={c.want} />
    </>
  )
}
