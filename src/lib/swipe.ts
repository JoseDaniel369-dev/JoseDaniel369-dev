/**
 * Escena a la que lleva un deslizamiento horizontal: hacia la izquierda avanza, hacia la derecha retrocede, y un
 * gesto corto (o casi vertical) se ignora para no pelear con el scroll. Da la vuelta al llegar al final.
 */
export function swipeScene(index: number, count: number, dx: number, threshold = 40): number {
  if (dx <= -threshold) return (index + 1) % count
  if (dx >= threshold) return (index - 1 + count) % count
  return index
}
