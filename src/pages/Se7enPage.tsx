import { ArrowUpRight, WifiOff } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { useNetwork } from '../context/NetworkContext'
import { profile } from '../data/profile'
import { projectById } from '../data/projects'
import { BrowserFrame } from '../components/BrowserFrame'
import { CaseCta } from '../components/CaseCta'
import { CaseHeader } from '../components/CaseHeader'
import { Phone } from '../components/Phone'
import { QuoteLink } from '../components/QuoteLink'
import { Se7enNumbers } from '../components/Se7enNumbers'
import { Shot } from '../components/Shot'
import { Testimonials } from '../components/Testimonials'
import '../components/Case.css'

/** Caso de estudio de Se7en: un trabajo real para un cliente, con capturas reales y cifras medidas. */
export function Se7enPage() {
  const { t } = useI18n()
  const { offline } = useNetwork()
  const s = t.se7en
  const tech = projectById('se7en')?.tech ?? []
  const host = new URL(profile.se7en.siteUrl).host

  return (
    <>
      <section className="case-hero band--noche" id="se7en" aria-labelledby="se7en-title">
        <div className="aurora" aria-hidden="true" />
        <div className="wrap">
          <CaseHeader
            project="se7en"
            id="se7en-title"
            chip={s.caseStudyChip}
            title={s.title}
            tagline={s.tagline}
            body={s.body}
            facts={[
              { label: s.facts.type, value: s.typeValue },
              { label: s.facts.role, value: s.roleValue },
              { label: s.facts.status, value: profile.se7en.launched ? s.statusValue : s.statusPreviewValue },
              {
                label: s.facts.stack,
                value: (
                  <ul className="project__tech" aria-label={s.stackLabel}>
                    {tech.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                ),
              },
            ]}
            actions={
              <>
                {offline ? (
                  <button className="btn btn--ink" type="button" disabled>
                    <WifiOff size={18} aria-hidden="true" />
                    {s.visitOffline}
                  </button>
                ) : (
                  <a className="btn btn--ink" href={profile.se7en.siteUrl} target="_blank" rel="noreferrer">
                    {s.visit}
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                )}
                <QuoteLink className="btn btn--outline" preset={{ type: 'web' }}>
                  {s.want}
                </QuoteLink>
              </>
            }
            note={s.privateNote}
          />
        </div>
      </section>

      <div className="section case">
        <div className="wrap">
          <div className="cs__block gallery">
            <h2 className="cs__h">{s.galleryTitle}</h2>
            <div className="gallery__main">
              <div data-tilt>
                <BrowserFrame url={host}>
                  <Shot
                    project="se7en"
                    name="home"
                    kind="desktop"
                    alt={s.shots.homeDesktop}
                    sizes="(min-width: 1240px) 840px, (min-width: 900px) 65vw, 60vw"
                    priority
                  />
                </BrowserFrame>
              </div>
              <div className="gallery__phone" data-tilt>
                <Phone>
                  <Shot project="se7en" name="home" kind="mobile" alt={s.shots.homeMobile} sizes="280px" />
                </Phone>
              </div>
            </div>
            <div className="gallery__row">
              <BrowserFrame url={`${host}/horarios`}>
                <Shot project="se7en" name="horarios" kind="desktop" alt={s.shots.horariosDesktop} sizes="(min-width: 760px) 46vw, 60vw" />
              </BrowserFrame>
              <BrowserFrame url={`${host}/clase-de-prueba`}>
                <Shot project="se7en" name="clase" kind="desktop" alt={s.shots.claseDesktop} sizes="(min-width: 760px) 46vw, 60vw" />
              </BrowserFrame>
            </div>
            <p className="gallery__note">{s.galleryNote}</p>
          </div>

          <div className="cs__block">
            <h2 className="cs__h">{s.challengeTitle}</h2>
            <p className="cs__lead">{s.challenge}</p>
            <ul className="cs__grid cs__grid--2">
              {s.decisions.map((d) => (
                <li key={d.t} className="card reveal">
                  <h3>{d.t}</h3>
                  <p>{d.d}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="cs__block">
            <h2 className="cs__h">{s.builtTitle}</h2>
            <ul className="cs__grid">
              {s.built.map((b) => (
                <li key={b.id} className="card reveal">
                  <h3>{b.t}</h3>
                  <p>{b.d}</p>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>

      <div className="section case-band band--cobalto">
        <div className="wrap">
          <div className="cs__block">
            <h2 className="cs__h">{s.numbersLabel}</h2>
            <Se7enNumbers />
          </div>
        </div>
      </div>

      <div className="section case">
        <div className="wrap">
          <Testimonials project="se7en" />

          <div className="cs__block">
            <h2 className="cs__h">{s.marketingTitle}</h2>
            <div className="s7__marketing card reveal">
              {[
                { title: s.marketingOnTitle, items: s.marketingOn },
                { title: s.marketingOffTitle, items: s.marketingOff },
              ].map((col) => (
                <div key={col.title}>
                  <h3>{col.title}</h3>
                  <ul>
                    {col.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <CaseCta preset={{ type: 'web' }} next="jfood" cta={s.want} />
    </>
  )
}
