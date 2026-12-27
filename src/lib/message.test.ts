import { expect, test } from 'vitest'
import { emailLink, messengerLink, orderMessage } from './message'
import type { Order } from './types'

const order: Order = {
  id: 'PP-1227-K4TR', createdAt: '2026-12-27T02:00:00.000Z', name: 'Ana', phone: '0917 123 4567',
  fulfilment: 'pickup', day: '2026-12-27', address: '', payment: 'maribank', note: '',
  lines: [
    { productId: 'a', name: "Children's Jigsaw Puzzle", variant: 'Outer Space', qty: 2, price: 150 },
    { productId: 'b', name: 'Wooden Salad Play Set', qty: 1, price: 215 },
  ],
  subtotal: 515,
}

test('pick-up layout', () => {
  expect(orderMessage(order)).toBe(`ORDER PP-1227-K4TR

Name: Ana
Mobile: 0917 123 4567

2 x Children's Jigsaw Puzzle (Outer Space) - ₱300
1 x Wooden Salad Play Set - ₱215
Items total: ₱515

Pick up: Sun, Dec 27
Payment: MariBank transfer`)
})

test('delivery layout with a note', () => {
  const text = orderMessage({ ...order, fulfilment: 'delivery', day: '2026-12-28', address: '1 Rizal St', note: 'Gift' })
  expect(text.split('\n\n').at(-1)).toBe(`Deliver on: Mon, Dec 28
Address: 1 Rizal St
Delivery fee: to be confirmed
Payment: MariBank transfer
Note: Gift`)
})

test('links are encoded', () => {
  expect(messengerLink('a & b\n₱1')).toBe('https://m.me/61596446412951?text=a%20%26%20b%0A%E2%82%B11')
  expect(emailLink('Order #1', 'a\nb')).toBe('mailto:piliplayph@gmail.com?subject=Order%20%231&body=a%0D%0Ab')
})

test('a changed order names the one it replaces', () => {
  const [first, second] = orderMessage({ ...order, replaces: 'PP-1227-OLD2' }).split('\n')
  expect(first).toBe(`ORDER ${order.id}`)
  expect(second).toBe('Replaces order PP-1227-OLD2')
})
