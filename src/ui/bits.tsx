import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import type { Photo } from '../lib/types'

const file = (name: string, size: 's' | 'l') => `${import.meta.env.BASE_URL}photos/${name}-${size}.webp`

export function Pic({ photo, sizes, eager, className, ...rest }: { photo: Photo; sizes: string; eager?: boolean; className?: string } & Record<`data-${string}`, string | undefined>) {
  return (
    <img
      {...rest}
      className={className}
      src={file(photo.src, 's')}
      srcSet={`${file(photo.src, 's')} 560w, ${file(photo.src, 'l')} 1200w`}
      sizes={sizes}
      alt={photo.alt}
      width={1200}
      height={800}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
export const photoUrl = file

/** The logo's three shapes, in its own geometry. */
export const TRIANGLE = 'M530.7 480 441 627.3A34 34 0 0 0 470 679H618A34 34 0 0 0 647 627.3L557.3 480Z'

export function Stepper({ qty, onChange, label }: { qty: number; onChange: (qty: number) => void; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" onClick={() => onChange(qty - 1)} aria-label={qty === 1 ? `Remove ${label}` : `One less ${label}`}>−</button>
      <output aria-live="polite">{qty}</output>
      <button type="button" onClick={() => onChange(qty + 1)} aria-label={`One more ${label}`}>+</button>
    </div>
  )
}

/** Add button that turns into a stepper. Keyboard focus follows the swap instead of dropping to the page. */
export function AddOrStep({ qty, label, onChange, children }: { qty: number; label: string; onChange: (qty: number) => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const pressed = useRef(false)
  const empty = qty === 0
  useLayoutEffect(() => {
    if (pressed.current) [...(box.current?.querySelectorAll('button') ?? [])].at(-1)?.focus({ preventScroll: true })
    pressed.current = false
  }, [empty])
  const change = (q: number) => {
    pressed.current = empty || q === 0
    onChange(q)
  }
  return (
    <div className="add" ref={box}>
      {empty ? <button type="button" className="button" onClick={() => change(1)}>{children}</button> : <Stepper qty={qty} label={label} onChange={change} />}
    </div>
  )
}

/** Moves focus to the new page's title, so a screen reader announces it and Tab starts from there. */
export function PageTitle({ children }: { children: ReactNode }) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => title.current?.focus({ preventScroll: true }), [])
  return <h1 ref={title} tabIndex={-1}>{children}</h1>
}
