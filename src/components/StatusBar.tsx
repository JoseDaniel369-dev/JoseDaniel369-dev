import { useEffect, useState } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { Menu, Moon, Plane, Sun, X } from 'lucide-react'
import { useI18n } from '../i18n/I18nContext'
import { useNetwork } from '../context/NetworkContext'
import type { Theme } from '../hooks/useTheme'
import { AirplaneSwitch } from './AirplaneSwitch'
import './StatusBar.css'

interface Props {
  theme: Theme
  onToggleTheme: () => void
}

/** Barra superior: marca, enlaces a las secciones, idioma y tema. En modo avión añade un aviso con su interruptor. */
export function StatusBar({ theme, onToggleTheme }: Props) {
  const { t, lang, otherHref, sec } = useI18n()
  const { offline } = useNetwork()
  const [open, setOpen] = useState(false)

  const links = [
    { href: sec('servicios'), label: t.nav.services },
    { href: sec('proyectos'), label: t.nav.projects },
    { href: sec('proceso'), label: t.nav.process },
    { href: sec('sobre-mi'), label: t.nav.about },
    { href: sec('contacto'), label: t.nav.quote, cta: true },
  ]

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="bar">
      <div className="bar__main">
        <div className="bar__inner wrap">
          <a className="bar__logo" href={sec('top')} aria-label={`JD, ${t.hero.name}`}>
            JD
          </a>

          <nav className="bar__links" aria-label={t.bar.nav}>
            {links.map((l) => (
              <a key={l.href} href={l.href} className={l.cta ? 'bar__cta' : undefined}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="bar__right">
            <a
              className="icon-btn icon-btn--text"
              href={otherHref}
              hrefLang={lang === 'es' ? 'en' : 'es'}
              lang={lang === 'es' ? 'en' : 'es'}
              aria-label={`${t.bar.langShort}: ${t.bar.lang}`}
              onClick={(e) => {
                // Conserva la sección en la que estabas al cambiar de idioma.
                if (location.hash) {
                  e.preventDefault()
                  location.href = otherHref + location.hash
                }
              }}
            >
              {t.bar.langShort}
            </a>
            <button className="icon-btn" onClick={onToggleTheme} aria-label={t.bar.theme}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="icon-btn bar__menu"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="menu-sheet"
              aria-label={open ? t.bar.closeMenu : t.bar.menu}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <m.nav
            id="menu-sheet"
            className="sheet"
            aria-label={t.bar.nav}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
          >
            {links.map((l) => (
              <a key={l.href} href={l.href} className={l.cta ? 'sheet__cta' : undefined} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            ))}
          </m.nav>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {offline && (
          <m.div
            className="banner"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="banner__row wrap">
              <p role="status">
                <Plane size={16} aria-hidden="true" />
                {t.bar.offlineBanner}
              </p>
              <span className="banner__switch">
                <span aria-hidden="true">{t.bar.airplane}</span>
                <AirplaneSwitch compact />
              </span>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  )
}
