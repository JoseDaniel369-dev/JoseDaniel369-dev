import { Suspense } from 'react'
import { Hero } from '../components/Hero'
import { Marquee } from '../components/Marquee'
import { WhyWeb } from '../components/WhyWeb'
import { Services } from '../components/Services'
import { Clients } from '../components/Clients'
import { Projects } from '../components/Projects'
import { Process } from '../components/Process'
import { Principles } from '../components/Principles'
import { HomeScreenStack } from '../components/HomeScreenStack'
import { Faq } from '../components/Faq'
import { ContactForm } from '../components/ContactForm'

/**
 * Portada: orientada a que una empresa entienda qué ofrezco, vea pruebas y contacte.
 * Cada <Suspense> es un límite de hidratación: React hidrata el hero primero y las demás secciones
 * por turnos, cediendo el hilo entre una y otra (sin una sola tarea larga).
 */
export function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <Suspense>
        <WhyWeb />
      </Suspense>
      <Suspense>
        <Services />
      </Suspense>
      <Suspense>
        <Clients />
      </Suspense>
      <Suspense>
        <Projects />
      </Suspense>
      <Suspense>
        <Process />
      </Suspense>
      <Suspense>
        <Principles />
      </Suspense>
      <Suspense>
        <HomeScreenStack />
      </Suspense>
      <Suspense>
        <Faq />
      </Suspense>
      <Suspense>
        <ContactForm />
      </Suspense>
    </>
  )
}
