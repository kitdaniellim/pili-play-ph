/** Sends a small copy of the toy to the basket along an arc, so it is clear where it went. */
export function flyToBasket(tile: Element | null | undefined, button: Element | null = document.activeElement) {
  const to = [...document.querySelectorAll('[data-basket]')].find((el) => el.getClientRects().length)
  if (!tile || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const seen = (el: Element) => { const r = el.getBoundingClientRect(); return r.right > 40 && r.left < innerWidth - 40 && r.bottom > 80 && r.top < innerHeight - 40 }
  // Leave from the toy when it is in view, otherwise from the button that was pressed.
  const a = (seen(tile) || !button ? tile : button).getBoundingClientRect()
  const b = to.getBoundingClientRect()
  const size = 96
  const host = document.createElement('div')
  host.className = 'flying'
  const toy = tile.cloneNode(true) as HTMLElement
  toy.classList.remove('swap', 'round')
  toy.style.viewTransitionName = ''
  host.append(toy)
  ;(document.querySelector('dialog[open]') ?? document.body).append(host)
  host.style.left = `${a.left + a.width / 2 - size / 2}px`
  host.style.top = `${a.top + a.height / 2 - size / 2}px`
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  // Sideways travel is steady while the height eases, which bends the path into a throw.
  const time = { duration: 520, fill: 'forwards' as const }
  // The basket's number waits for the toy to land before it pops.
  document.documentElement.classList.add('in-flight')
  setTimeout(() => document.documentElement.classList.remove('in-flight'), 900)
  host.animate([{ translate: '0 0' }, { translate: `${dx}px 0` }], { ...time, easing: 'linear' })
  toy.animate([{ transform: 'translateY(0) scale(1)' }, { transform: `translateY(${dy}px) scale(.45)`, opacity: 0.9 }], { ...time, easing: dy < 0 ? 'cubic-bezier(.2,.8,.5,1)' : 'cubic-bezier(.5,-.5,.8,.6)' }).finished.finally(() => host.remove())
}
