import { useRef, useState, type PointerEvent } from 'react'
import { findProduct } from '../config/products'
import { strike, unlock } from '../lib/chime'
import { arrowKeys, Price } from './bits'

// Bar colours read off the real toy, low note to high.
const BARS = ['#d8242f', '#f2761b', '#f6c500', '#7cc142', '#1f9bd8', '#2b4a9b', '#6a3d9a', '#e8628f']
/** Dark numbers on the light bars, light on the dark ones. */
const INK = ['#fff', '#001d47', '#001d47', '#001d47', '#001d47', '#fff', '#fff', '#001d47']
const SONG = [1, 1, 5, 5, 6, 6, 5, 4, 4, 3, 3, 2, 2, 1]

export function Xylophone() {
  const row = useRef<HTMLDivElement>(null)
  const over = useRef<number | null>(null)
  /** A finger that has just landed: it may be about to scroll the page instead. */
  const waiting = useRef<{ timer: number; x: number; y: number } | null>(null)
  const [step, setStep] = useState(0)
  const [at, setAt] = useState(0)
  const set = findProduct('eight-in-one')

  const play = (bar: number) => {
    strike(bar)
    const el = row.current?.children[bar] as HTMLElement | undefined
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    el?.animate(calm ? [{ filter: 'brightness(1.25)' }, { filter: 'none' }] : [{ transform: 'translateY(9px)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(2px)' }, { transform: 'none' }], { duration: calm ? 200 : 340, easing: 'ease-out' })
    setStep((s) => {
      const now = s === SONG.length ? 0 : s
      return SONG[now] === bar + 1 ? now + 1 : bar + 1 === SONG[0] ? 1 : now
    })
  }

  const land = () => {
    if (!waiting.current) return
    clearTimeout(waiting.current.timer)
    waiting.current = null
    if (over.current !== null) play(over.current)
  }
  const stop = () => {
    clearTimeout(waiting.current?.timer)
    waiting.current = null
    over.current = null
  }

  // Sliding across the bars plays each one, the way a mallet does.
  const slide = (e: PointerEvent) => {
    if (over.current === null) return
    const w = waiting.current
    if (w) {
      if (Math.abs(e.clientY - w.y) > 8) return stop()
      if (Math.abs(e.clientX - w.x) < 8) return
      land()
    }
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-bar]')
    const bar = hit ? Number(hit.dataset.bar) : null
    if (bar === null || bar === over.current) return
    over.current = bar
    play(bar)
  }

  return (
    <section className="xylo" aria-labelledby="xylo-title">
      <div className="xylo-text">
        <h2 id="xylo-title">Try the xylophone</h2>
        <p>It’s one of the toys in the 8-in-1 set. {set?.price != null && <a className="link" href={`#/toy/${set.id}`}>See the set, <Price of={set.price} /></a>}</p>
        <p className="song">
          <span>Twinkle Twinkle<span className="sr">: {SONG.join(' ')}</span></span>
          <span className="notes" aria-hidden="true">
            {SONG.map((n, i) => <b key={i} className={i < step ? 'done' : i === step ? 'next' : undefined} style={{ background: BARS[n - 1], color: INK[n - 1] }}>{n}</b>)}
          </span>
        </p>
      </div>
      <div className="xylo-toy">
        <div
          className="bars"
          ref={row}
          role="group"
          aria-label="Xylophone"
          onPointerDown={(e) => {
            const hit = (e.target as HTMLElement).closest<HTMLElement>('[data-bar]')
            if (!hit) return
            hit.releasePointerCapture?.(e.pointerId)
            over.current = Number(hit.dataset.bar)
            if (e.pointerType === 'mouse') play(over.current)
            else waiting.current = { timer: window.setTimeout(land, 70), x: e.clientX, y: e.clientY }
          }}
          onPointerMove={slide}
          onPointerUp={() => { land(); unlock(); stop() }}
          onPointerCancel={stop}
          onPointerLeave={stop}
          onKeyDown={(e) => { arrowKeys(e); const n = Number(e.key); if (n >= 1 && n <= 8) play(n - 1) }}
        >
          {BARS.map((c, i) => (
            <button key={c} type="button" data-bar={i} tabIndex={i === at ? 0 : -1} onFocus={() => setAt(i)} style={{ background: c, color: INK[i], height: `${100 - i * 5.4}%` }} aria-label={`Bar ${i + 1}`}
              onClick={(e) => { if (e.detail === 0) play(i) }}>
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
