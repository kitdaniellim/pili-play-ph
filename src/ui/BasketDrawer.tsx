import { useEffect, useRef } from 'react'
import { useBasket } from '../lib/basket'
import { peso } from '../lib/money'
import { BasketLines } from './BasketLines'

export function BasketDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, total } = useBasket()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialog.current
    if (open && !d?.open) d?.showModal()
    if (!open) d?.close()
  }, [open])

  return (
    <dialog ref={dialog} className="drawer" aria-labelledby="basket-title" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="drawer-body">
        <div className="drawer-head">
          <h2 id="basket-title">Basket</h2>
          <button type="button" className="close" onClick={onClose}>Close</button>
        </div>
        {lines.length === 0 && <p className="empty">Nothing here yet. <a className="link" href="#shop" onClick={onClose}>See the toys</a></p>}
        <BasketLines key={String(open)} />
        {lines.length > 0 && (
          <div className="drawer-foot">
            <p className="total"><span>Items</span><b>{peso(total)}</b></p>
            <a className="button" href="#/order" onClick={onClose}>Order form</a>
          </div>
        )}
      </div>
    </dialog>
  )
}
