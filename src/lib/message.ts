import shop from '../config/shop.json'
import { peso } from './money'
import { dayLabel } from './rules'
import type { Order } from './types'

export function orderMessage(order: Order): string {
  const delivery = order.fulfilment === 'delivery'
  const payment = shop.payments.find((p) => p.id === order.payment)?.name ?? order.payment
  return [
    `ORDER ${order.id}`,
    ...(order.replaces ? [`Replaces order ${order.replaces}`] : []),
    '',
    `Name: ${order.name}`,
    `Mobile: ${order.phone}`,
    '',
    ...order.lines.map(
      (l) => `${l.qty} x ${l.name}${l.variant ? ` (${l.variant})` : ''} - ${peso(l.price * l.qty)}`,
    ),
    `Items total: ${peso(order.subtotal)}`,
    '',
    `${delivery ? 'Deliver on' : 'Pick up'}: ${dayLabel(order.day)}`,
    ...(delivery ? [`Address: ${order.address}`, 'Delivery fee: to be confirmed'] : []),
    `Payment: ${payment}`,
    ...(order.note ? [`Note: ${order.note}`] : []),
  ].join('\n')
}

export function messengerLink(text: string): string {
  return `${shop.messengerUrl}?text=${encodeURIComponent(text)}`
}

export function emailLink(subject: string, body: string): string {
  const crlf = body.replace(/\r?\n/g, '\r\n')
  return `mailto:${shop.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(crlf)}`
}
