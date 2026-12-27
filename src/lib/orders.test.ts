import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { createOrder, newOrderId } from './orders'
import type { Order, OrderDraft, OrderLine } from './types'

const now = new Date('2026-12-27T10:00:00+08:00')
const draft: OrderDraft = {
  name: '  Ana ', phone: '+639171234567', fulfilment: 'pickup', day: '2026-12-27',
  address: 'Old address', payment: 'cash', note: ' hi ',
}
const lines: OrderLine[] = [
  { productId: 'a', name: 'A', qty: 2, price: 150 },
  { productId: 'b', name: 'B', qty: 1, price: 215 },
]

describe('order id', () => {
  test('uses the shop date and a clear alphabet', () => {
    expect(newOrderId(new Date('2026-12-31T16:30:00Z'), () => 0)).toBe('PP-0101-2222')
    expect(newOrderId(now, () => 0.999999)).toBe('PP-1227-ZZZZ')
    for (let i = 0; i < 31; i++) {
      expect(newOrderId(now, () => i / 31)).toMatch(/^PP-1227-[2-9A-HJKMNP-Z]{4}$/)
    }
  })
})

describe('createOrder', () => {
  test('trims, normalises, totals and drops the pick-up address', () => {
    expect(createOrder(draft, lines, now)).toMatchObject({
      name: 'Ana', phone: '0917 123 4567', address: '', note: 'hi', subtotal: 515, createdAt: now.toISOString(),
    })
  })
  test('keeps the delivery address', () => {
    const order = createOrder({ ...draft, fulfilment: 'delivery', payment: 'bank', address: ' 1 Rizal St ' }, lines, now)
    expect(order.address).toBe('1 Rizal St')
  })
  test('throws on problems or no lines', () => {
    expect(() => createOrder({ ...draft, name: '' }, lines, now)).toThrow('Add your name')
    expect(() => createOrder(draft, [], now)).toThrow()
  })
})

describe('storage', () => {
  const data = new Map<string, string>()
  const working = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  }
  const order = (n: number): Order => ({
    ...createOrder(draft, lines, now),
    id: `PP-${n}`,
    createdAt: new Date(now.getTime() + n * 1000).toISOString(),
  })
  const fresh = () => import('./orders')

  beforeEach(() => {
    data.clear()
    vi.resetModules()
    vi.stubGlobal('sessionStorage', working)
  })
  afterEach(() => vi.unstubAllGlobals())

  test('survives a reload', async () => {
    await (await fresh()).saveOrder(order(1))
    vi.resetModules()
    expect(await (await fresh()).getOrder('PP-1')).toMatchObject({ id: 'PP-1', subtotal: 515 })
    expect(await (await fresh()).getOrder('PP-none')).toBeNull()
  })
  test('keeps the 20 newest', async () => {
    const store = await fresh()
    for (let n = 1; n <= 22; n++) await store.saveOrder(order(n))
    expect(await store.getOrder('PP-2')).toBeNull()
    expect(await store.getOrder('PP-3')).not.toBeNull()
    expect(JSON.parse([...data.values()][0] ?? '[]')).toHaveLength(20)
  })
  test('finds the newest order again after a reload', async () => {
    const store = await fresh()
    expect(await store.latestOrder()).toBeNull()
    await store.saveOrder(order(1))
    await store.saveOrder(order(2))
    vi.resetModules()
    expect((await (await fresh()).latestOrder())?.id).toBe('PP-2')
  })
  test.each(['not json', '{"a":1}', 'null', '[null,5,{"id":"PP-1"}]'])('ignores junk %s', async (junk) => {
    vi.stubGlobal('sessionStorage', { ...working, getItem: () => junk })
    const store = await fresh()
    expect(await store.getOrder('PP-1')).toBeNull()
    await store.saveOrder(order(2))
    expect(await store.getOrder('PP-2')).not.toBeNull()
  })
  test('works when storage throws or is missing', async () => {
    const fail = () => {
      throw new Error('blocked')
    }
    for (const broken of [{ getItem: fail, setItem: fail }, undefined]) {
      vi.resetModules()
      vi.stubGlobal('sessionStorage', broken)
      const store = await fresh()
      expect(await store.getOrder('PP-1')).toBeNull()
      await store.saveOrder(order(1))
      expect((await store.getOrder('PP-1'))?.id).toBe('PP-1')
    }
  })
})
