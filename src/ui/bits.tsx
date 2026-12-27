import { Fragment, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { MAX } from '../lib/basket'
import { peso } from '../lib/money'
import type { Photo, TileArt } from '../lib/types'
import { AddIcon } from './Basket'
import { Icon } from './icons'

export const photoUrl = (name: string, size: 's' | 'l') => `./photos/${name}-${size}.webp`

export function Pic({ photo, sizes, eager, className, ...rest }: { photo: Photo; sizes: string; eager?: boolean; className?: string } & Record<`data-${string}`, string | undefined>) {
  return (
    <img
      {...rest}
      className={className}
      src={photoUrl(photo.src, 's')}
      srcSet={`${photoUrl(photo.src, 's')} 560w, ${photoUrl(photo.src, 'l')} 1200w`}
      sizes={sizes}
      alt={photo.alt}
      width={1200}
      height={800}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
/** s and l are for tiles; h is the one size made for the hero. */
export const toyUrl = (name: string, size: 's' | 'l' | 'h') => `./toys/${name}-${size}.webp`

/** A coloured tile with real toys cut out of the shop's photos. `large` keeps the small copy underneath until the sharp one arrives. */
export function Tile({ art, sizes, large, className = '', named, ...rest }: { art: TileArt; sizes: string; large?: boolean; className?: string; named?: boolean } & Record<`data-${string}`, string | undefined>) {
  return (
    <div {...rest} className={`tile ${art.bg} ${className}`} role={named ? 'img' : undefined} aria-label={named ? art.alt : undefined}>
      {art.photo && <img className="full" src={photoUrl(art.photo, 's')} srcSet={`${photoUrl(art.photo, 's')} 560w, ${photoUrl(art.photo, 'l')} 1200w`} sizes={sizes} alt="" loading={large ? 'eager' : 'lazy'} decoding="async" />}
      {art.cuts.map((c) => {
        const place = { ...c.at, rotate: c.turn ? `${c.turn}deg` : undefined, clipPath: c.clip }
        const set = `${toyUrl(c.src, 's')} 560w, ${toyUrl(c.src, 'l')} 1100w`
        if (!large) return <img key={c.src} src={toyUrl(c.src, 's')} srcSet={set} sizes={sizes} alt="" loading="lazy" fetchPriority="low" decoding="async" style={place} />
        return (
          <Fragment key={c.src}>
            <img src={toyUrl(c.src, 's')} alt="" style={place} />
            <img src={toyUrl(c.src, 's')} srcSet={set} sizes={sizes} alt="" style={place} />
          </Fragment>
        )
      })}
    </div>
  )
}

/** A price with a lighter peso sign: at heavy weights its two bars fill in and read as a struck-out price. */
export const Price = ({ of }: { of: number }) => <span className="amount"><span className="peso">₱</span>{peso(of).slice(1)}</span>

export function Stepper({ qty, onChange, label }: { qty: number; onChange: (qty: number) => void; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" onClick={() => onChange(qty - 1)} aria-label={qty === 1 ? `Remove ${label}` : `One less ${label}`}>−</button>
      <output aria-live="polite">{qty}</output>
      <button type="button" disabled={qty >= MAX} onClick={() => onChange(qty + 1)} aria-label={`One more ${label}`}>+</button>
    </div>
  )
}

/** How long "Added" stays before the stepper takes its place. A second tap in that time does nothing. */
const SETTLE = 750

/** True for a moment after something is added. */
export function useJustAdded(): [boolean, () => void] {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!on) return
    const t = setTimeout(() => setOn(false), SETTLE)
    return () => clearTimeout(t)
  }, [on])
  return [on, () => setOn(true)]
}

/** Add button that says so, then turns into a stepper. Keyboard focus follows the swap instead of dropping to the page. */
export function AddOrStep({ qty, label, price, onChange, children }: { qty: number; label: string; price?: number; onChange: (qty: number) => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const pressed = useRef(false)
  const [added, justAdded] = useJustAdded()
  const button = qty === 0 || added
  useLayoutEffect(() => {
    if (pressed.current && !added) {
      ;[...(box.current?.querySelectorAll('button') ?? [])].at(-1)?.focus({ preventScroll: true })
      pressed.current = false
    }
  }, [button, added])
  const change = (q: number) => {
    if (added) return
    if (qty === 0) justAdded()
    pressed.current = qty === 0 || q === 0
    onChange(q)
  }
  return (
    <div className="add" ref={box}>
      {button ? (
        <button type="button" className={added ? 'button toy-button added' : 'button toy-button'} onClick={() => change(1)}>
          {added ? <><Icon name="tick" />Added</> : <><AddIcon /><span>{children}</span>{price !== undefined && <span className="button-price"><Price of={price} /></span>}</>}
        </button>
      ) : (
        <Stepper qty={qty} label={label} onChange={change} />
      )}
    </div>
  )
}

/** Left and right arrows move between the buttons in a row, which then takes one Tab stop instead of many. */
export function arrowKeys(e: KeyboardEvent<HTMLElement>) {
  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
  if (!step) return
  const row = [...e.currentTarget.querySelectorAll('button')]
  const next = row[row.indexOf(document.activeElement as HTMLButtonElement) + step]
  if (!next) return
  e.preventDefault()
  next.focus()
}

/** Moves focus to the new page's title, so a screen reader announces it and Tab starts from there. */
export function PageTitle({ children }: { children: ReactNode }) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus({ preventScroll: true }), [])
  return <h1 ref={title} tabIndex={-1}>{children}</h1>
}
