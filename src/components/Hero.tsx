import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'
import { useNetwork } from '../context/NetworkContext'
import { swipeScene } from '../lib/swipe'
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
  const swipeFrom = useRef<{ x: number; y: number } | null>(null)
  // La captura de Se7en (65 KB) se pide cuando el navegador está inactivo, no durante el primer pintado: en móvil el
  // teléfono queda bajo la primera pantalla y su descarga le quitaba ~2 puntos a Lighthouse (LCP +250 ms).
  // En pantallas anchas, donde el teléfono se ve al cargar, se pide en cuanto hidrata.
  const [shotReady, setShotReady] = useState(false)
  useEffect(() => {
    if (matchMedia('(min-width: 960px)').matches) {
      setShotReady(true)
      return
    }
    const arm = () => {
      if ('requestIdleCallback' in window) window.requestIdleCallback(() => setShotReady(true))
      else setTimeout(() => setShotReady(true), 300)
    }
    if (document.readyState === 'complete') {
      arm()
      return
    }
    window.addEventListener('load', arm, { once: true })
    return () => window.removeEventListener('load', arm)
  }, [])

  // Sin red se queda en la app: es la maqueta que cuenta la historia offline-first.
  const scene: Scene = offline ? 'app' : scenes[index]
  // El «reloj» de la rotación es la barra de progreso de la pestaña activa (una animación CSS): al terminar pasa a la
  // siguiente escena. Con «reducir movimiento» la animación no existe y la rotación tampoco; al pasar el puntero
  // por encima la animación se pausa (ver Hero.css).
  const auto = !offline && !picked

  const sceneWords = t.hero.sceneWords
  const sceneOf = (word: string) =>
    scenes.find((s) => sceneWords[s].toLowerCase() === word.replace(/[.,;:!?]+$/, '').toLowerCase())

  // Deslizar el dedo sobre el teléfono cambia de escena. Solo cuenta un gesto más horizontal que vertical.
  const onSwipeStart = (e: PointerEvent) => {
    swipeFrom.current = e.pointerType === 'touch' ? { x: e.clientX, y: e.clientY } : null
  }
  const onSwipeEnd = (e: PointerEvent) => {
    const from = swipeFrom.current
    swipeFrom.current = null
    if (!from || offline) return
    const dx = e.clientX - from.x
    if (Math.abs(dx) < Math.abs(e.clientY - from.y)) return
    const next = swipeScene(index, scenes.length, dx)
    if (next !== index) {
      setPicked(true)
      setIndex(next)
    }
  }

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
          <div className="hero__stage" data-tilt onPointerDown={onSwipeStart} onPointerUp={onSwipeEnd} onPointerCancel={() => (swipeFrom.current = null)}>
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
                    shotReady ? (
                      <Shot project="se7en" name="home" kind="mobile" alt={t.hero.shotAlt} sizes="280px" />
                    ) : (
                      <div className="hero__shot-ph" />
                    )
                  ) : (
                    <Screen id={scene === 'app' ? 'diary' : 'flow'} />
                  )}
                </m.div>
              </AnimatePresence>
            </Phone>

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
