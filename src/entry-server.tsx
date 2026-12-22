import { renderToString } from 'react-dom/server'
import { I18nProvider } from './i18n/I18nContext'
import { NetworkProvider } from './context/NetworkContext'
import type { Lang, Page } from './routes'
import { es } from './i18n/es'
import { en } from './i18n/en'
import { projectsByDate } from './data/projects'
import App from './App'

export { indexablePages, langs, paths } from './routes'

/** Usado por scripts/prerender.mjs: devuelve el HTML de una página en un idioma. */
export function render(lang: Lang, page: Page): string {
  return renderToString(
    <I18nProvider lang={lang} page={page}>
      <NetworkProvider>
        <App />
      </NetworkProvider>
    </I18nProvider>,
  )
}

export const dictionaries = { es, en }

/** Proyectos por fecha, para los datos estructurados de /proyectos/. */
export const projectList = (lang: Lang) =>
  projectsByDate.map((p) => ({ name: dictionaries[lang].projects.items[p.id].name, page: p.casePage }))
