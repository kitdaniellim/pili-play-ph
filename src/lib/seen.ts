import { useLayoutEffect, useState, type RefObject } from 'react'

/**
 * For drawings that play once when they scroll into view. 'waiting' only starts after the page's script runs,
 * so without a script, or with reduced motion, the drawing is simply there in its finished state.
 */
export function useSeen(ref: RefObject<Element | null>, share = 0.6): 'waiting' | 'seen' | undefined {
  const [state, setState] = useState<'waiting' | 'seen'>()
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Already on screen, for instance after a reload further down: leave it finished.
    if (el.getBoundingClientRect().top < innerHeight) return
    setState('waiting')
    const watch = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return
      setState('seen')
      watch.disconnect()
    }, { threshold: share })
    watch.observe(el)
    return () => watch.disconnect()
  }, [ref, share])
  return state
}
