import type { ReactNode } from 'react'

interface Props {
  eyebrow: string
  title: ReactNode
  lead?: ReactNode
  id?: string
  /** `h1` solo en el título principal de cada página. */
  as?: 'h1' | 'h2'
}

/** Cabecera común de sección: etiqueta, título y entradilla. Da el mismo ritmo a todas las páginas. */
export function SectionHead({ eyebrow, title, lead, id, as: Tag = 'h2' }: Props) {
  return (
    <header className="shead">
      <p className="eyebrow">{eyebrow}</p>
      <Tag id={id} className="section__title">
        {title}
      </Tag>
      {lead && <p className="section__lead">{lead}</p>}
    </header>
  )
}
