import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { findProduct } from '../config/products'
import { songs } from '../config/songs'
import { strike, unlock } from '../lib/chime'
import { nextSong } from '../lib/songqueue'
import { arrowKeys, Price } from './bits'
import { Icon } from './icons'

// Bar colours read off the real toy, low note to high.
const BARS = ['#d8242f', '#f2761b', '#f6c500', '#7cc142', '#1f9bd8', '#2b4a9b', '#6a3d9a', '#e8628f']
/** Dark numbers on the light bars, light on the dark ones. */
const INK = ['#fff', '#001d47', '#001d47', '#001d47', '#001d47', '#fff', '#fff', '#001d47']
/** A click leaves a button focused, and the next number key would then put a ring round it. The mouse doesn't need the focus; Tab still gives it. */
const keepFocus = (e: MouseEvent) => e.preventDefault()
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Xylophone() {
  const row = useRef<HTMLDivElement>(null)
  const over = useRef<number | null>(null)
  /** A finger that has just landed: it may be about to scroll the page instead. */
  const waiting = useRef<{ timer: number; x: number; y: number } | null>(null)
  const [song, setSong] = useState(songs[0]!)
  const [step, setStep] = useState(0)
  const [at, setAt] = useState(0)
  const [turns, setTurns] = useState(0)
  const set = findProduct('eight-in-one')
  const { notes } = song
  const finished = step === notes.length

  const bounce = (bar: number, delay = 0) =>
    row.current?.children[bar]?.animate(calm() ? [{ filter: 'brightness(1.25)' }, { filter: 'none' }] : [{ transform: 'translateY(9px)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(2px)' }, { transform: 'none' }], { duration: calm() ? 200 : 340, delay, easing: 'ease-out' })

  const play = (bar: number) => {
    strike(bar)
    bounce(bar)
    setStep((s) => {
      const now = s === notes.length ? 0 : s
      return notes[now] === bar + 1 ? now + 1 : bar + 1 === notes[0] ? 1 : now
    })
  }

  // The last note runs a wave along the bars.
  useEffect(() => {
    if (finished && !calm()) BARS.forEach((_, i) => bounce(i, 260 + i * 55))
  }, [finished])

  // Keys 1 to 8 work whenever the xylophone is on screen and nothing else is using the keyboard.
  const latest = useRef(play)
  latest.current = play
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (!(n >= 1 && n <= 8) || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
      if (document.querySelector('dialog[open]') || (e.target as HTMLElement).closest?.('input, textarea, select')) return
      const box = row.current?.getBoundingClientRect()
      const middle = box ? box.top + box.height / 2 : -1
      if (middle > 0 && middle < innerHeight) latest.current(n - 1)
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [])

  const another = () => {
    setSong(nextSong(song.id))
    setStep(0)
    setTurns((t) => t + 1)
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
        <div className={finished ? 'song finished' : 'song'}>
          <div className="song-name">
            <button type="button" className="another" onMouseDown={keepFocus} onClick={another} aria-label="Another song"><span style={{ rotate: `${turns * 360}deg` }}><Icon name="next" /></span></button>
            <h3 aria-live="polite">{song.name}<span className="sr">: {notes.join(' ')}</span></h3>
          </div>
          <p className="notes" key={song.id} aria-hidden="true">
            {notes.map((n, i) => <b key={i} className={finished ? undefined : i < step ? 'done' : i === step ? 'next' : undefined} style={{ background: BARS[n - 1], color: INK[n - 1], '--i': i } as React.CSSProperties}>{n}</b>)}
          </p>
        </div>
        <p className="keys">Keys <kbd>1</kbd> to <kbd>8</kbd> work too</p>
      </div>
      <div className="xylo-toy">
        <div
          className="bars"
          ref={row}
          role="group"
          aria-label="Xylophone"
          onMouseDown={keepFocus}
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
          onKeyDown={arrowKeys}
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
