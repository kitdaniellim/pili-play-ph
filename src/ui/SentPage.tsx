import { useEffect, useState } from 'react'
import shop from '../config/shop.json'
import { useBasket } from '../lib/basket'
import { emailLink, messengerLink, orderMessage } from '../lib/message'
import { getOrder } from '../lib/orders'
import { go } from '../lib/router'
import { clock } from '../lib/rules'
import type { BasketLine, Order } from '../lib/types'
import { LAST_BASKET } from './OrderPage'

export function SentPage({ id }: { id: string }) {
  const { lines, replace } = useBasket()
  const [order, setOrder] = useState<Order | null | undefined>()
  const [copied, setCopied] = useState(false)
  useEffect(() => { void getOrder(id).then(setOrder) }, [id])
  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 2000); return () => clearTimeout(t) }, [copied])

  if (order === undefined) return <main className="order" />
  if (order === null)
    return (
      <main className="order empty-order">
        <h1>Order not found</h1>
        <p>Orders are kept on the phone or computer that made them. Message the shop with your order number and they can look it up.</p>
        <a className="button" href="#shop">Shop toys</a>
      </main>
    )

  const text = orderMessage(order)
  const change = () => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(LAST_BASKET) ?? '[]')
      if (lines.length === 0 && Array.isArray(saved)) replace(saved as BasketLine[])
    } catch { /* nothing to restore */ }
    go('#/order')
  }

  return (
    <main className="order sent">
      <div>
        <h1>Press send in Messenger</h1>
        <p>Your order should be typed in the chat already. If the box is empty, copy it here and paste it there.</p>
        <div className="sent-actions">
          <a className="button" href={messengerLink(text)} target="_blank" rel="noreferrer">Open Messenger</a>
          <button type="button" className="button quiet" onClick={() => void navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})}>{copied ? 'Copied' : 'Copy order'}</button>
          <a className="link" href={emailLink(`Order ${order.id}`, text)}>Email it</a>
        </div>
        <h2>After you send it</h2>
        <p>We’ll check stock and reply with your total.{' '}
          {order.payment === 'cash'
            ? `Bring cash to ${shop.address} before ${clock(shop.pickupCutoffHour)}.`
            : `We’ll include the payment details. Pay within ${shop.payWithinMinutes} minutes to keep your toys.`}
        </p>
        <p><button type="button" className="link" onClick={change}>Change this order</button></p>
      </div>
      <pre className="slip" aria-label="Your order">{text}</pre>
    </main>
  )
}
