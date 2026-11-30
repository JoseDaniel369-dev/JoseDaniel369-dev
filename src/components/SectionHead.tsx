import type { CSSProperties, ReactNode } from 'react'
import { Words } from './Words'

interface Props {
  eyebrow: string
  title: ReactNode
  lead?: ReactNode
  id?: string
  /** `h1` solo en el título principal de cada página. */
  as?: 'h1' | 'h2'
  /** Nombre de transición de vista del título (ver `caseTitleVT`): el título «viaja» de una página a otra. */
  titleStyle?: CSSProperties
}

/**
 * Cabecera común de sección: etiqueta, título y entradilla. Da el mismo ritmo a todas las páginas.
 * Las palabras de un título de sección (`h2`) suben una a una al hacer scroll; las del `h1` suben al cargar la
 * página (fx.css, «Tipografía cinética»). Ninguna empieza con opacidad 0: el texto es el mismo desde el primer pintado.
 */
export function SectionHead({ eyebrow, title, lead, id, as: Tag = 'h2', titleStyle }: Props) {
  return (
    <header className={Tag === 'h1' ? 'shead enter' : 'shead shead--kinetic'}>
      <p className="eyebrow">{eyebrow}</p>
      <Tag id={id} className="section__title" style={titleStyle}>
        {typeof title === 'string' ? <Words text={title} /> : title}
      </Tag>
      {lead && <p className="section__lead">{lead}</p>}
    </header>
  )
}
