import { useEffect } from 'react'
import { LazyMotion, MotionConfig } from 'motion/react'
import { useI18n } from './i18n/I18nContext'
import { startPointerFx } from './lib/pointerFx'
import { startTouchFx } from './lib/touchFx'
import { StatusBar } from './components/StatusBar'
import { CommandPalette } from './components/CommandPalette'
import { Footer } from './components/Footer'
import { MobileCta } from './components/MobileCta'
import { HomePage } from './pages/HomePage'
import { ProjectsPage } from './pages/ProjectsPage'
import { Se7enPage } from './pages/Se7enPage'
import { JfoodPage } from './pages/JfoodPage'
import { CrosslistPage } from './pages/CrosslistPage'
import { LegalPage } from './pages/LegalPage'
import { NotFoundPage } from './pages/NotFoundPage'

// Las funciones de animación (drag, layout, gestos) llegan después del primer pintado.
const loadFeatures = () => import('./motionFeatures').then((mod) => mod.default)

/** Cada URL monta una sola página; la barra, el pie y la paleta son comunes a todas. */
export default function App() {
  const { t, page } = useI18n()

  // Señal de que React ya hidrató la página: las pruebas automáticas la esperan antes de interactuar.
  useEffect(() => {
    document.documentElement.dataset.hydrated = 'true'
  }, [])

  // Inclinación e imán que siguen al ratón (solo con puntero fino y sin «reducir movimiento»).
  useEffect(() => startPointerFx(), [])

  // Onda al tocar con el dedo (solo pantallas táctiles y sin «reducir movimiento»).
  useEffect(() => startTouchFx(), [])

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadFeatures}>
        <a className="skip-link" href="#contenido">
          {t.bar.skip}
        </a>
        <StatusBar />
        <main id="contenido" tabIndex={-1}>
          {page === 'home' && <HomePage />}
          {page === 'projects' && <ProjectsPage />}
          {page === 'se7en' && <Se7enPage />}
          {page === 'jfood' && <JfoodPage />}
          {page === 'crosslist' && <CrosslistPage />}
          {page === 'legal' && <LegalPage />}
          {page === 'notFound' && <NotFoundPage />}
        </main>
        <Footer />
        <MobileCta />
        <CommandPalette />
      </LazyMotion>
    </MotionConfig>
  )
}
