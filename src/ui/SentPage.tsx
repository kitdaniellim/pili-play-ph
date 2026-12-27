import { useEffect, useState } from 'react'
import shop from '../config/shop.json'
import { useBasket } from '../lib/basket'
import { emailLink, messengerLink, orderMessage } from '../lib/message'
import { getOrder } from '../lib/orders'
import { go } from '../lib/router'
import { clock } from '../lib/rules'
import type { Order } from '../lib/types'
import { PageTitle } from './bits'
import { saveDraft, setReplaces } from './OrderPage'

export function SentPage({ id }: { id: string }) {
  const { lines, replace } = useBasket()
  const [order, setOrder] = useState<Order | null | undefined>()
  const [copied, setCopied] = useState(false)
  useEffect(() => { void getOrder(id).then(setOrder) }, [id])
  useEffect(() => { if (!copied) return; const t = setTimeout(() => setCopied(false), 2000); return () => clearTimeout(t) }, [copied])

  if (order === undefined) return <main className="order" id="main" />
  if (order === null)
    return (
      <main className="order empty-order" id="main">
        <PageTitle>Order not found</PageTitle>
        <p>An order page only opens in the tab that made it. If you already sent the order, message the shop with its number.</p>
        <a className="button" href="#shop">Shop toys</a>
      </main>
    )

  const text = orderMessage(order)
  const change = () => {
    // This order's toys and details come back; anything added since stays in the basket too.
    const mine = order.lines.map(({ productId, variantId, qty }) => ({ productId, variantId, qty }))
    const since = lines.filter((l) => !mine.some((m) => m.productId === l.productId && m.variantId === l.variantId))
    replace([...mine, ...since.map(({ productId, variantId, qty }) => ({ productId, variantId, qty }))])
    const { name, phone, fulfilment, day, address, payment, note } = order
    setReplaces(order.id)
    saveDraft({ name, phone, fulfilment, day, address, payment, note })
    go('#/order')
  }

  return (
    <main className="order sent" id="main">
      <div>
        <PageTitle>Press send in Messenger</PageTitle>
        <p>Your order should be typed in the chat already. If the box is empty, copy it here and paste it there.</p>
        <div className="sent-actions">
          <a className="button" href={messengerLink(text)} target="_blank" rel="noreferrer">Open Messenger</a>
          <button type="button" className="button quiet" onClick={() => void navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})}>{copied ? 'Copied' : 'Copy order'}</button>
          <a className="link" href={emailLink(`Order ${order.id}`, text)}>Email it</a>
        </div>
        <h2>After you send it</h2>
        <p>We’ll check stock and reply {shop.samples.replyTime} with your total.{' '}
          {order.payment === 'cash'
            ? <>Wait for that reply before you go, then bring cash to {shop.address} before {clock(shop.pickupCutoffHour)}. <a href={shop.mapUrl} target="_blank" rel="noreferrer">Map</a></>
            : `We’ll include the payment details. Pay within ${shop.payWithinMinutes} minutes to keep your toys.`}
        </p>
        {order.payment !== 'cash' && order.fulfilment === 'pickup' && (
          <p>Then pick them up at {shop.address}, until {clock(shop.pickupCutoffHour)}. <a href={shop.mapUrl} target="_blank" rel="noreferrer">Map</a></p>
        )}
        <p><button type="button" className="link" onClick={change}>Change this order</button></p>
      </div>
      <pre className="slip" aria-label="Your order">{text}</pre>
    </main>
  )
}
