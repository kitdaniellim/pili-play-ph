import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

export type Route =
  | { page: 'home'; section?: string }
  | { page: 'toy'; id: string }
  | { page: 'order' }
  | { page: 'sent'; id: string }

function parse(hash: string): Route {
  const [, a, b] = hash.replace(/^#/, '').split('/')
  if (a === 'toy' && b) return { page: 'toy', id: decodeURIComponent(b) }
  if (a === 'order' && b) return { page: 'sent', id: decodeURIComponent(b) }
  if (a === 'order') return { page: 'order' }
  return { page: 'home', section: hash.startsWith('#/') ? undefined : hash.slice(1) || undefined }
}

let route = parse(location.hash)
let index: number = history.state?.i ?? 0
if (history.state?.i === undefined) history.replaceState({ i: index }, '')
const listeners = new Set<() => void>()

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs a state change inside a view transition when the browser and the visitor allow it. */
export function transition(update: () => void): Promise<void> {
  if (!document.startViewTransition || still()) {
    flushSync(update)
    return Promise.resolve()
  }
  const t = document.startViewTransition(() => flushSync(update))
  t.ready.catch(() => {})
  return t.finished.catch(() => {})
}

const cardPhoto = (r: Route) =>
  r.page === 'toy' ? document.querySelector<HTMLElement>(`[data-card-photo="${CSS.escape(r.id)}"]`) : null

function apply(next: Route) {
  const from = route
  const swap = () => {
    route = next
    listeners.forEach((l) => l())
  }
  const opening = from.page === 'home' && next.page === 'toy'
  const closing = from.page === 'toy' && next.page === 'home'
  if (!opening && !closing) {
    swap()
    if (next.page !== 'home') scrollTo(0, 0)
    return
  }
  // The card photo and the sheet photo share one name, so the photo grows out of the card and back into it.
  const card = cardPhoto(opening ? next : from)
  if (card && opening) card.style.viewTransitionName = 'toy-photo'
  void transition(() => {
    if (card) card.style.viewTransitionName = opening ? '' : 'toy-photo'
    swap()
  }).then(() => {
    if (card) card.style.viewTransitionName = ''
  })
}

function sync() {
  if (history.state?.i === undefined) history.replaceState({ i: ++index }, '')
  else index = history.state.i
  const next = parse(location.hash)
  if (JSON.stringify(next) !== JSON.stringify(route)) apply(next)
}
addEventListener('popstate', sync)
addEventListener('hashchange', sync)

export function go(hash: string) {
  history.pushState({ i: ++index }, '', hash)
  sync()
}

/** Back to the shop: real Back when we came from it, otherwise replace so Back still leaves the site. */
export function closeToy() {
  if (index > 0) history.back()
  else {
    history.replaceState({ i: index }, '', location.pathname + location.search)
    sync()
  }
}

export const useRoute = () =>
  useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => route)
