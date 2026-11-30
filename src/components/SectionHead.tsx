import type { CSSProperties, ReactNode } from 'react'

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
 * Las cabeceras de sección (`h2`) aparecen al hacer scroll (`.reveal`); el `h1` no, porque puede ser el LCP.
 */
export function SectionHead({ eyebrow, title, lead, id, as: Tag = 'h2', titleStyle }: Props) {
  return (
    <header className={Tag === 'h1' ? 'shead' : 'shead reveal'}>
      <p className="eyebrow">{eyebrow}</p>
      <Tag id={id} className="section__title" style={titleStyle}>
        {title}
      </Tag>
      {lead && <p className="section__lead">{lead}</p>}
    </header>
  )
}
