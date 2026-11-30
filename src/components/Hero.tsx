import { useEffect, useState } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { useI18n } from '../i18n/I18nContext'
import { useNetwork } from '../context/NetworkContext'
import { Avatar } from './Avatar'
import { Phone } from './Phone'
import { QuoteLink } from './QuoteLink'
import { Shot } from './Shot'
import { Screen } from './screens/Screens'
import './Hero.css'

/** Maquetas que alternan en el teléfono: la web real de un cliente (Se7en) y la app propia (JfooD). */
const rotation = ['se7en', 'diary'] as const

export function Hero() {
  const { t, href } = useI18n()
  const { offline } = useNetwork()
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(false)
  const [hovered, setHovered] = useState(false)

  // Alterna solo si nadie ha elegido, el puntero no está encima y no hay "reducir movimiento".
  // Sin red se queda en JfooD: es la maqueta que cuenta la historia offline-first.
  useEffect(() => {
    if (offline || reduce || picked || hovered) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % rotation.length), 5500)
    return () => window.clearInterval(id)
  }, [offline, reduce, picked, hovered])

  const current = offline ? 'diary' : rotation[index]
  const real = current === 'se7en'
  const choices = [
    { id: 0, label: t.hero.screenSe7en },
    { id: 1, label: t.hero.screenJfood },
  ]

  return (
    <section className="hero" id="top">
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

          <h1 className="hero__title">{t.hero.title}</h1>

          <p className="hero__lead">{t.hero.lead}</p>

          <div className="hero__cta">
            <QuoteLink className="btn btn--primary btn--lg">{t.hero.ctaTalk}</QuoteLink>
            <a className="btn btn--outline btn--lg" href="#proyectos">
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

        <div className="hero__phone" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
          <Phone label={real ? undefined : t.project.mockCaption}>
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={current}
                style={{ height: '100%' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {real ? (
                  <Shot project="se7en" name="home" kind="mobile" alt={t.hero.shotAlt} sizes="280px" />
                ) : (
                  <Screen id="diary" />
                )}
              </m.div>
            </AnimatePresence>
          </Phone>

          <p className="hero__caption" aria-live="polite">
            {real ? t.hero.captionReal : t.hero.captionMock}
          </p>

          <div className="hero__screens" role="group" aria-label={t.hero.screensLabel}>
            {choices.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={current === rotation[c.id]}
                disabled={offline && c.id !== 1}
                onClick={() => {
                  setPicked(true)
                  setIndex(c.id)
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
