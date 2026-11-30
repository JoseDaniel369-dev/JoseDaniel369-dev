import { Wifi, WifiOff } from 'lucide-react'

/**
 * Mini demostraciones de cada servicio para la cabecera de su tarjeta. Son decorativas (`aria-hidden`): el texto de la
 * tarjeta ya lo dice todo. El movimiento está en Services.css y solo existe sin «reducir movimiento».
 */

/** Web: una página esquemática y la nota de rendimiento que se rellena. */
function DemoWeb() {
  return (
    <div className="sdemo sdemo--web" aria-hidden="true">
      <div className="sdemo__page">
        <i />
        <i />
        <i />
      </div>
      <div className="sdemo__ring" />
    </div>
  )
}

/** App: el interruptor de red cambia y los datos del móvil no se mueven. */
function DemoApp() {
  return (
    <div className="sdemo sdemo--app" aria-hidden="true">
      <div className="sdemo__phone">
        <i />
        <i />
        <i />
      </div>
      <div className="sdemo__net">
        <span className="sdemo__icon sdemo__icon--on">
          <Wifi size={22} />
        </span>
        <span className="sdemo__icon sdemo__icon--off">
          <WifiOff size={22} />
        </span>
        <span className="sdemo__switch">
          <span />
        </span>
      </div>
    </div>
  )
}

/** Automatización: un paquete de datos recorre tres pasos. */
function DemoFlow() {
  return (
    <div className="sdemo sdemo--flow" aria-hidden="true">
      <span className="sdemo__node" />
      <span className="sdemo__line">
        <i />
      </span>
      <span className="sdemo__node" />
      <span className="sdemo__line">
        <i />
      </span>
      <span className="sdemo__node" />
    </div>
  )
}

export function ServiceDemo({ id }: { id: string }) {
  if (id === 'web') return <DemoWeb />
  if (id === 'software') return <DemoApp />
  return <DemoFlow />
}
