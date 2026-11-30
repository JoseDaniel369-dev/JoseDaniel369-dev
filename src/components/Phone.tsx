import type { ReactNode } from 'react'
import { Plane } from 'lucide-react'
import { useNetwork } from '../context/NetworkContext'
import './Phone.css'

interface Props {
  children: ReactNode
  /** Texto accesible de una maqueta dibujada. Si dentro va una captura real con su propio alt, no se pasa. */
  label?: string
}

/** Marco de móvil para las capturas y la maqueta de JfooD. */
export function Phone({ children, label }: Props) {
  const { offline } = useNetwork()

  return (
    <div className="phone-stage">
      <div className="phone" {...(label ? { role: 'img', 'aria-label': label } : {})}>
        <div className="phone__island" aria-hidden="true" />
        <div className="phone__status" aria-hidden="true">
          <span>9:41</span>
          {offline && <Plane size={12} />}
        </div>
        <div className="phone__screen">{children}</div>
        <div className="phone__home" aria-hidden="true" />
      </div>
    </div>
  )
}
