import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

export type Route =
  | { page: 'home'; section?: string }
  | { page: 'toy'; id: string }
  | { page: 'order' }
  | { page: 'sent'; id: string }

function parse(hash: string): Route {
  const [, a, b] = hash.replace(/^#/, '').split('/')
  if (a === 'toy' && b) return { page: 'toy', id: b }
  if (a === 'order' && b) return { page: 'sent', id: b }
  if (a === 'order') return { page: 'order' }
  return { page: 'home', section: hash.startsWith('#/') ? undefined : hash.slice(1) || undefined }
}

/** False while the page is being pre-built, where there is no address or history. */
const live = typeof window !== 'undefined'

let route: Route = live ? parse(location.hash) : { page: 'home' }
const KEPT = 'pili.scroll'
let index: number = live ? (history.state?.i ?? 0) : 0
const reloaded = live && history.state?.i !== undefined

// Left alone, the browser jumps to #shop when a toy closes, so scroll positions are kept here instead.
const scrolls = new Map<number, number>()
/** What to put back, and where the page was, when someone returns to a place they left through a link that changed the shop. */
const undo = new Map<number, { top: number; run: () => void }>()
export const undoOnReturn = (run: () => void) => void undo.set(index, { top: scrollY, run })
const jump = (top: number) => scrollTo({ top, behavior: 'instant' })

/** Once, after the first render: back to where a reload left off, or to the section in the address. */
export function startScroll() {
  let kept: string[] = []
  try { kept = (sessionStorage.getItem(KEPT) ?? '').split(':') } catch { /* private mode */ }
  if (reloaded && kept[0] === String(index)) jump(Number(kept[1]))
  else if (route.page === 'home' && route.section) document.getElementById(route.section)?.scrollIntoView()
}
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

/** The toy's card, if it is on screen. A photo flying in from somewhere unseen explains nothing. */
function cardPhoto(r: Route) {
  const card = r.page === 'toy' ? document.querySelector<HTMLElement>(`[data-card-photo="${CSS.escape(r.id)}"]`) : null
  const box = card?.getBoundingClientRect()
  return card && box && box.bottom > 80 && box.top < innerHeight ? card : null
}

function apply(next: Route, returning: boolean) {
  const from = route
  const swap = () => {
    route = next
    listeners.forEach((l) => l())
  }
  const opening = from.page === 'home' && next.page === 'toy'
  const closing = from.page === 'toy' && next.page === 'home'
  if (!opening && !closing) {
    flushSync(swap)
    // Only the shop is worth returning to mid-page. The order page may have changed length since.
    const before = returning && next.page === 'home' ? scrolls.get(index) : undefined
    const section = next.page === 'home' && next.section ? document.getElementById(next.section) : null
    if (before !== undefined) jump(before)
    else if (section) section.scrollIntoView()
    else if (from.page !== 'home' || next.page !== 'home') jump(0)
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
  const i: number | undefined = history.state?.i
  const returning = i !== undefined && i !== index
  if (i !== index) scrolls.set(index, undo.get(index)?.top ?? scrollY)
  if (i === undefined) history.replaceState({ i: ++index }, '')
  else index = i
  if (returning) {
    const u = undo.get(index)
    undo.delete(index)
    if (u) flushSync(u.run)
  }
  const next = parse(location.hash)
  if (JSON.stringify(next) !== JSON.stringify(route)) apply(next, returning)
}
if (live) {
  if (!reloaded) history.replaceState({ i: index }, '')
  history.scrollRestoration = 'manual'
  // popstate alone covers links, Back and Forward. Listening to hashchange too would run every change twice.
  addEventListener('popstate', sync)
  addEventListener('pagehide', () => { try { sessionStorage.setItem(KEPT, `${index}:${scrollY}`) } catch { /* private mode */ } })
}

export function go(hash: string) {
  history.pushState(null, '', hash)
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

export const currentRoute = () => route

export const useRoute = () =>
  useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => route, () => route)
