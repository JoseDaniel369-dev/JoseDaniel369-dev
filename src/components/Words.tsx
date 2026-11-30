import { Fragment, type CSSProperties } from 'react'

interface Props {
  text: string
  /**
   * Si la palabra es una de las que se iluminan (escenas del hero), devuelve su clave. Los signos de puntuación
   * pegados a la palabra no cuentan para reconocerla.
   */
  sceneOf?: (word: string) => string | undefined
  /** Clave de la escena activa: su palabra recibe `is-on`. */
  activeScene?: string
}

/**
 * Parte un texto en palabras, cada una con su máscara (.kw) para la tipografía cinética de fx.css.
 * El texto sigue siendo el mismo para lectores de pantalla y buscadores: solo cambia el marcado.
 */
export function Words({ text, sceneOf, activeScene }: Props) {
  return (
    <>
      {text.split(' ').map((word, i) => {
        const scene = sceneOf?.(word)
        return (
          <Fragment key={`${word}-${i}`}>
            <span className="kw">
              <span
                className={scene ? `kw__in scene-word${scene === activeScene ? ' is-on' : ''}` : 'kw__in'}
                style={{ '--i': i } as CSSProperties}
                {...(scene ? { 'data-scene': scene } : {})}
              >
                {word}
              </span>
            </span>{' '}
          </Fragment>
        )
      })}
    </>
  )
}
