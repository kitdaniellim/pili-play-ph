import { useLayoutEffect, useRef, useState } from 'react'
import { useBasket, type FullLine } from '../lib/basket'
import { peso } from '../lib/money'
import { Pic, Stepper } from './bits'

/** The basket's rows with Undo, used in the drawer and beside the order form. */
export function BasketLines() {
  const { lines, setQty } = useBasket()
  const [removed, setRemoved] = useState<FullLine | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const focusOn = useRef<string | null>(null)

  // Removing a row takes its buttons away, so focus moves to Undo, and back to the row after Undo.
  useLayoutEffect(() => {
    if (focusOn.current) box.current?.querySelector<HTMLElement>(focusOn.current)?.focus({ preventScroll: true })
    focusOn.current = null
  }, [removed])

  const change = (l: FullLine, qty: number) => {
    focusOn.current = qty < 1 ? '.undo button' : null
    setRemoved(qty < 1 ? l : null)
    setQty(l.productId, l.variantId, qty)
  }
  const undo = (l: FullLine) => {
    focusOn.current = `[data-line="${l.key}"] button:last-of-type`
    setQty(l.productId, l.variantId, l.qty)
    setRemoved(null)
  }

  return (
    <div ref={box}>
      {lines.length > 0 && (
        <ul className="lines">
          {lines.map((l) => (
            <li key={l.key} data-line={l.key}>
              <Pic photo={{ src: l.photo.src, alt: '' }} sizes="90px" />
              <div>
                <p className="line-name">{l.name}{l.variant && <span>{l.variant}</span>}</p>
                <Stepper qty={l.qty} label={[l.name, l.variant].filter(Boolean).join(', ')} onChange={(q) => change(l, q)} />
              </div>
              <p className="price">{peso(l.price * l.qty)}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="undo" role="status">
        {removed && <>Removed {removed.name}. <button type="button" className="link" onClick={() => undo(removed)}>Undo</button></>}
      </p>
    </div>
  )
}
