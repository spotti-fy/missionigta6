/** Offset per flyTo: sposta il pin a sinistra così la card (a destra del pin) resta visibile. */
export function cardOffset(container: HTMLElement | undefined): [number, number] {
  const w = container?.clientWidth ?? 800
  // card ~300px a destra del pin: centra il blocco pin+card
  return [-Math.min(150, Math.max(0, w / 2 - 60)), 40]
}
