import { useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'
import { useNetwork } from '../context/NetworkContext'
import { homeProjects, type Category } from '../data/projects'
import { useAfterLoad } from '../hooks/useAfterLoad'
import { swipeScene } from '../lib/swipe'
import { Avatar } from './Avatar'
import { Phone } from './Phone'
import { QuoteLink } from './QuoteLink'
import { Shot } from './Shot'
import { Words } from './Words'
import { Screen } from './screens/Screens'
import './Hero.css'

/** Lo que enseña el teléfono, en el orden en que rota: los tres proyectos más recientes con portada. */
const scenes = homeProjects.slice(0, 3)
const categories: Category[] = ['web', 'app']

export function Hero() {
  const { t, href } = useI18n()
  const { offline } = useNetwork()
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(false)
  const swipeFrom = useRef<{ x: number; y: number } | null>(null)
  const shotReady = useAfterLoad()

  const scene = scenes[index]
  const cover = scene.cover!
  const info = t.projects.items[scene.id]
  // El «reloj» de la rotación es la barra de progreso de la pestaña activa (una animación CSS): al terminar pasa a la
  // siguiente escena. Con «reducir movimiento» la animación no existe y la rotación tampoco; al pasar el puntero
  // por encima la animación se pausa (ver Hero.css).
  const auto = !offline && !picked

  const sceneWords = t.hero.sceneWords
  const sceneOf = (word: string) =>
    categories.find((c) => sceneWords[c].toLowerCase() === word.replace(/[.,;:!?]+$/, '').toLowerCase())

  // Deslizar el dedo sobre el teléfono cambia de escena. Solo cuenta un gesto más horizontal que vertical.
  const onSwipeStart = (e: PointerEvent) => {
    swipeFrom.current = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY } : null
  }
  const onSwipeEnd = (e: PointerEvent) => {
    const from = swipeFrom.current
    swipeFrom.current = null
    if (!from) return
    const dx = e.clientX - from.x
    if (Math.abs(dx) < Math.abs(e.clientY - from.y)) return
    const next = swipeScene(index, scenes.length, dx)
    if (next !== index) {
      setPicked(true)
      setIndex(next)
    }
  }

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
            <Words text={t.hero.title} sceneOf={sceneOf} activeScene={scene.category} />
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
        </div>

        <div className="hero__phone">
          <div className="hero__stage" data-tilt onPointerDown={onSwipeStart} onPointerUp={onSwipeEnd} onPointerCancel={() => (swipeFrom.current = null)}>
            <Phone label={'screen' in cover ? info.shots[cover.screen] : undefined}>
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={scene.id}
                  style={{ height: '100%' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {'screen' in cover ? (
                    <Screen id={cover.screen} />
                  ) : shotReady ? (
                    <Shot project={scene.id} name={cover.phones[0]} kind="mobile" alt={info.shots[cover.phones[0]]} sizes="(min-width: 960px) 262px, 222px" />
                  ) : (
                    <div className="hero__shot-ph" />
                  )}
                </m.div>
              </AnimatePresence>
            </Phone>
          </div>

          <div className="hero__screens" role="group" aria-label={t.hero.screensLabel}>
            {scenes.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={index === i}
                onClick={() => {
                  setPicked(true)
                  setIndex(i)
                }}
              >
                {t.projects.items[s.id].name}
                {auto && index === i && (
                  <i className="hero__bar" aria-hidden="true" onAnimationEnd={() => setIndex((n) => (n + 1) % scenes.length)} />
                )}
              </button>
            ))}
          </div>

          <p className="hero__caption">
            {info.caption}
            {scene.casePage && (
              <>
                <br />
                <a href={href(scene.casePage)}>{t.projects.caseStudy}</a>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  )
}
