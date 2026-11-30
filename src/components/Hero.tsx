import { useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'
import { useNetwork } from '../context/NetworkContext'
import { Avatar } from './Avatar'
import { Phone } from './Phone'
import { QuoteLink } from './QuoteLink'
import { Shot } from './Shot'
import { Words } from './Words'
import { Screen } from './screens/Screens'
import './Hero.css'

/** Lo que enseña el teléfono, en el orden en que rota: la web de un cliente, mi app y una automatización. */
const scenes = ['web', 'app', 'flow'] as const
type Scene = (typeof scenes)[number]

export function Hero() {
  const { t, href } = useI18n()
  const { offline } = useNetwork()
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(false)

  // Sin red se queda en la app: es la maqueta que cuenta la historia offline-first.
  const scene: Scene = offline ? 'app' : scenes[index]
  // El «reloj» de la rotación es la barra de progreso de la pestaña activa (una animación CSS): al terminar pasa a la
  // siguiente escena. Con «reducir movimiento» la animación no existe y la rotación tampoco; al pasar el puntero
  // por encima la animación se pausa (ver Hero.css).
  const auto = !offline && !picked

  const sceneWords = t.hero.sceneWords
  const sceneOf = (word: string) =>
    scenes.find((s) => sceneWords[s].toLowerCase() === word.replace(/[.,;:!?]+$/, '').toLowerCase())

  const caption = scene === 'web' ? t.hero.captionReal : scene === 'app' ? t.hero.captionMock : t.hero.captionFlow

  return (
    <section className="hero" id="top">
      <div className="aurora" aria-hidden="true" />

      <div className="hero__inner wrap">
        <div className="hero__copy">
          <div className="hero__id">
            <Avatar alt={t.hero.photoAlt} size={44} />
            <p>
              <span className="hero__name">{t.hero.name}</span>
              <span className="hero__role">
                {t.hero.role} · {t.hero.place}
              </span>
            </p>
          </div>

          <h1 className="hero__title enter">
            <Words text={t.hero.title} sceneOf={sceneOf} activeScene={scene} />
          </h1>

          <p className="hero__lead">{t.hero.lead}</p>

          <div className="hero__cta">
            <QuoteLink className="btn btn--primary btn--lg" data-magnetic>
              {t.hero.ctaTalk}
            </QuoteLink>
            <a className="btn btn--outline btn--lg" href="#proyectos" data-magnetic>
              {t.hero.ctaProjects}
            </a>
          </div>
          <p className="hero__response">{t.hero.response}</p>

          <div className="hero__proof">
            <p>{t.hero.proofLabel}</p>
            <ul>
              {t.hero.proof.map((p) => (
                <li key={p.label}>
                  <a href={href(p.page)}>{p.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hero__phone">
          <div className="hero__stage" data-tilt>
            <Phone label={scene === 'web' ? undefined : scene === 'app' ? t.project.mockCaption : t.hero.captionFlow}>
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={scene}
                  style={{ height: '100%' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {scene === 'web' ? (
                    <Shot project="se7en" name="home" kind="mobile" alt={t.hero.shotAlt} sizes="280px" />
                  ) : (
                    <Screen id={scene === 'app' ? 'diary' : 'flow'} />
                  )}
                </m.div>
              </AnimatePresence>
            </Phone>

            {/* Dos datos de cada escena que «saltan» del teléfono. Repiten lo que ya dice el texto de la página. */}
            <ul className="hero__chips" aria-hidden="true">
              {t.hero.chips[scene].map((c, i) => (
                <li key={`${scene}-${i}`} className={`hero__chip hero__chip--${i}`}>
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <p className="hero__caption" aria-live="polite">
            {caption}
          </p>

          <div className="hero__screens" role="group" aria-label={t.hero.screensLabel}>
            {scenes.map((s, i) => (
              <button
                key={s}
                type="button"
                aria-pressed={scene === s}
                disabled={offline && s !== 'app'}
                onClick={() => {
                  setPicked(true)
                  setIndex(i)
                }}
              >
                {t.hero.scenes[s]}
                {auto && scene === s && (
                  <i className="hero__bar" aria-hidden="true" onAnimationEnd={() => setIndex((n) => (n + 1) % scenes.length)} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
