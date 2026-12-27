import { useEffect, useRef, useState } from 'react'
import { useBasket, type FullLine } from '../lib/basket'
import { peso } from '../lib/money'
import { Pic, Stepper } from './bits'

export function BasketDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, total, setQty } = useBasket()
  const dialog = useRef<HTMLDialogElement>(null)
  const [removed, setRemoved] = useState<FullLine | null>(null)

  useEffect(() => {
    const d = dialog.current
    if (open && !d?.open) d?.showModal()
    if (!open) { d?.close(); setRemoved(null) }
  }, [open])

  const change = (l: FullLine, qty: number) => {
    setRemoved(qty < 1 ? l : null)
    setQty(l.productId, l.variantId, qty)
  }

  return (
    <dialog ref={dialog} className="drawer" aria-labelledby="basket-title" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="drawer-body">
        <div className="drawer-head">
          <h2 id="basket-title">Basket</h2>
          <button type="button" className="close" onClick={onClose}>Close</button>
        </div>
        {lines.length === 0 ? (
          <p className="empty">Nothing here yet. <a className="link" href="#shop" onClick={onClose}>See the toys</a></p>
        ) : (
          <ul className="lines">
            {lines.map((l) => (
              <li key={l.key}>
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
          {removed && <>Removed {removed.name}. <button type="button" className="link" onClick={() => { setQty(removed.productId, removed.variantId, removed.qty); setRemoved(null) }}>Undo</button></>}
        </p>
        {lines.length > 0 && (
          <div className="drawer-foot">
            <p className="total"><span>Items</span><b>{peso(total)}</b></p>
            <a className="button" href="#/order">Order form</a>
          </div>
        )}
      </div>
    </dialog>
  )
}
