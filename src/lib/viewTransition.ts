import type { CSSProperties } from 'react'
import type { IndexablePage } from '../routes'

/**
 * Nombre de transición de vista del título de un caso de estudio. Al navegar entre páginas, el navegador
 * empareja los elementos que llevan el mismo nombre y los anima de un sitio al otro: el título de la tarjeta
 * de la portada «viaja» hasta el h1 del caso, y «Siguiente caso» se convierte en el h1 del otro caso.
 *
 * El nombre debe ser único en cada página: si se repite, el navegador cancela la transición entera.
 * Sin soporte de View Transitions (o con «reducir movimiento»), el estilo no tiene ningún efecto.
 */
export const caseTitleVT = (id: Extract<IndexablePage, 'se7en' | 'jfood'>): CSSProperties => ({
  viewTransitionName: `case-title-${id}`,
})
