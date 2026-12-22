import { profile } from './profile'
import type { ScreenId } from '../components/screens/Screens'
import type { CasePage } from '../routes'

/**
 * Lista de proyectos: de aquí salen el teléfono del hero, la sección Proyectos de la portada y la página /proyectos/.
 * El orden lo decide `date`: el más reciente con portada (`cover`) pasa solo al puesto principal.
 * Para añadir uno nuevo:
 *  1. Añade una entrada aquí.
 *  2. Añade su texto en `projects.items[id]` de src/i18n/es.ts y en.ts.
 *  3. Pon sus capturas en public/shots/<id>/ (dos tamaños por captura, ver Shot.tsx).
 * Si quieres un caso de estudio propio, crea su página en src/pages, regístrala en src/routes.ts
 * y apunta `casePage` a ella (la receta completa está en docs/PENDIENTE.md).
 */
export type Category = 'web' | 'app'

/** Portada: capturas reales (la primera de móvil es la que enseña el hero) o una maqueta ilustrativa. */
export type Cover = { phones: [string, ...string[]]; desktop?: string } | { screen: ScreenId }

export interface Project {
  id: string
  /** Fecha de publicación (AAAA-MM-DD). */
  date: string
  category: Category
  /** `client` = trabajo para un cliente; `own` = proyecto propio. Se distingue siempre en la tarjeta. */
  kind: 'client' | 'own'
  /** Código abierto (el repositorio es público). */
  oss?: boolean
  /** Es una versión previa, todavía sin lanzamiento. */
  preview?: boolean
  /** Color de marca del proyecto (#rrggbb): fondo de su portada. El color del texto encima se calcula. */
  accent?: string
  /** Sin portada solo sale en /proyectos/, nunca en la portada de la web. */
  cover?: Cover
  tech: string[]
  repo?: string
  release?: string
  /** Web publicada del proyecto. */
  site?: string
  /** Página interna con el caso de estudio. */
  casePage?: CasePage
}

export const projects: Project[] = [
  {
    id: 'crosslist',
    date: '2026-12-21',
    category: 'app',
    kind: 'own',
    oss: true,
    accent: '#ffc21a',
    cover: { phones: ['objetivo', 'lista'] },
    tech: ['React', 'TypeScript', 'Vite', 'Firebase', 'Tailwind CSS', 'Playwright'],
    repo: profile.crosslist.repoUrl,
    site: profile.crosslist.siteUrl,
    casePage: 'crosslist',
  },
  {
    id: 'se7en',
    date: '2026-11-28',
    category: 'web',
    kind: 'client',
    preview: !profile.se7en.launched,
    accent: '#d90b0b',
    cover: { phones: ['home'], desktop: 'home' },
    tech: ['Astro', 'TypeScript', 'Tailwind CSS', 'GSAP', 'Playwright', 'Cloudflare'],
    site: profile.se7en.siteUrl,
    casePage: 'se7en',
  },
  {
    id: 'portfolio',
    date: '2026-11-25',
    category: 'web',
    kind: 'own',
    oss: true,
    tech: ['React', 'Vite', 'TypeScript', 'Playwright'],
    repo: profile.portfolio.repoUrl,
  },
  {
    id: 'jfood',
    date: '2026-11-24',
    category: 'app',
    kind: 'own',
    oss: true,
    accent: '#10b981',
    cover: { screen: 'diary' },
    tech: ['React Native', 'Expo', 'TypeScript', 'Fastify', 'SQLite', 'Gemini'],
    repo: profile.jfood.repoUrl,
    release: profile.jfood.releaseUrl,
    casePage: 'jfood',
  },
]

/** Todos, del más reciente al más antiguo. */
export const projectsByDate = [...projects].sort((a, b) => b.date.localeCompare(a.date))

/** Los que enseña la portada: el principal y cuatro más. La portada no crece aunque haya muchos proyectos. */
export const HOME_LIMIT = 5
export const homeProjects = projectsByDate.filter((p) => p.cover).slice(0, HOME_LIMIT)

export const projectById = (id: string) => projects.find((p) => p.id === id)

/** Siguiente caso de estudio, del más reciente al más antiguo; tras el último vuelve al primero. */
export function nextCase(current: CasePage): CasePage {
  const cases = projectsByDate.flatMap((p) => (p.casePage ? [p.casePage] : []))
  return cases[(cases.indexOf(current) + 1) % cases.length]
}

/** Texto casi negro o blanco, el que más contraste dé sobre el color (luminancia relativa de WCAG). */
export function inkOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return (l + 0.05) / 0.053 > 1.05 / (l + 0.05) ? '#0a0a0a' : '#ffffff'
}
