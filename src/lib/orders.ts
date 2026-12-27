// Swap this file for a Supabase version later: keep saveOrder and getOrder as they are.
// Orders hold names and addresses, and github.io storage is shared between projects, so they last only as long as the tab.
import shop from '../config/shop.json'
import { normalisePhone, shopNow, validate } from './rules'
import type { Order, OrderDraft, OrderLine, PaymentId } from './types'

const ID_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const STORAGE_KEY = 'pili-play-orders'
const KEEP = 20

export function newOrderId(now: Date = new Date(), random: () => number = Math.random): string {
  const { day } = shopNow(now)
  const code = Array.from({ length: 4 }, () => ID_ALPHABET[Math.floor(random() * ID_ALPHABET.length)]).join('')
  return `${shop.orderPrefix}-${day.slice(5, 7)}${day.slice(8)}-${code}`
}

export function createOrder(draft: OrderDraft, lines: OrderLine[], now: Date = new Date()): Order {
  const problems = Object.values(validate(draft, now))
  if (problems.length) throw new Error(problems.join('. '))
  if (!lines.length) throw new Error('Add a toy to your order')
  return {
    id: newOrderId(now),
    createdAt: now.toISOString(),
    name: draft.name.trim(),
    phone: normalisePhone(draft.phone) as string,
    fulfilment: draft.fulfilment,
    day: draft.day,
    address: draft.fulfilment === 'delivery' ? draft.address.trim() : '',
    payment: draft.payment as PaymentId,
    note: draft.note.trim(),
    lines: lines.map((line) => ({ ...line })),
    subtotal: lines.reduce((sum, line) => sum + line.price * line.qty, 0),
  }
}

let memory: Order[] = []

function isOrder(value: unknown): value is Order {
  const order = value as Partial<Order> | null
  return (
    typeof order?.id === 'string' &&
    typeof order.createdAt === 'string' &&
    typeof order.subtotal === 'number' &&
    Array.isArray(order.lines)
  )
}

function stored(): Order[] {
  try {
    const data: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(data) ? data.filter(isOrder) : []
  } catch {
    return []
  }
}

export async function saveOrder(order: Order): Promise<void> {
  const others = new Map([...stored(), ...memory].map((o) => [o.id, o]))
  others.delete(order.id)
  memory = [order, ...others.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, KEEP)
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memory))
  } catch {
    // Storage is full or blocked: the in-memory copy still serves this visit.
  }
}

export async function getOrder(id: string): Promise<Order | null> {
  return memory.find((o) => o.id === id) ?? stored().find((o) => o.id === id) ?? null
}

/** The newest order made in this tab. */
export async function latestOrder(): Promise<Order | null> {
  return memory[0] ?? stored()[0] ?? null
}
