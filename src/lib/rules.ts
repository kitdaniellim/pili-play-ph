import shop from '../config/shop.json'
import type { Fulfilment, OrderDraft, PaymentId } from './types'

export function shopNow(now: Date = new Date()): { day: string; hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: shop.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? ''
  return {
    day: `${get('year')}-${get('month')}-${get('day')}`,
    hour: Number(get('hour')),
    minute: Number(get('minute')),
  }
}

function addDays(day: string, count: number): string {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

/** "2026-12-30" -> "Wed, Dec 30" */
export function dayLabel(day: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${day}T00:00:00Z`))
}

export const clock = (hour: number) => `${hour % 12 || 12}:00 ${hour % 24 < 12 ? 'AM' : 'PM'}`

export function dayOptions(
  fulfilment: Fulfilment,
  now: Date = new Date(),
): { day: string; label: string; disabled: boolean; reason?: string }[] {
  const today = shopNow(now)
  const pickup = fulfilment === 'pickup'
  const cutoff = pickup ? shop.pickupCutoffHour : shop.deliveryCutoffHour
  return Array.from({ length: shop.claimWithinDays + 1 }, (_, i) => {
    const day = addDays(today.day, i)
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayLabel(day)
    if (i > 0 || today.hour < cutoff) return { day, label, disabled: false }
    const reason = `${pickup ? 'Pick-up' : 'Delivery'} closes at ${clock(cutoff)}`
    return { day, label, disabled: true, reason }
  })
}

export function paymentOptions(
  fulfilment: Fulfilment,
  day: string,
  now: Date = new Date(),
): { id: PaymentId; name: string; disabled: boolean; reason?: string }[] {
  const today = shopNow(now)
  // With no day chosen yet, cash is on offer only while today can still be picked.
  const cashAllowed = fulfilment === 'pickup' && (day === '' ? today.hour < shop.pickupCutoffHour : day === today.day)
  return shop.payments.map((p) => {
    const option = { id: p.id as PaymentId, name: p.name }
    return p.online || cashAllowed
      ? { ...option, disabled: false }
      : { ...option, disabled: true, reason: 'Cash is for same-day pick-up only' }
  })
}

export function normalisePhone(input: string): string | null {
  const digits = input.replace(/[\s\-()[\]]/g, '')
  const local = /^(?:\+?63|0)?(9\d{9})$/.exec(digits)?.[1]
  return local ? `0${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}` : null
}

export function fieldError(field: keyof OrderDraft, draft: OrderDraft, now: Date = new Date()): string | null {
  switch (field) {
    case 'name':
      return draft.name.trim() ? null : 'Add your name'
    case 'phone':
      return normalisePhone(draft.phone) ? null : 'Use an 11-digit mobile number, like 0917 123 4567'
    case 'fulfilment':
      return draft.fulfilment === 'pickup' || draft.fulfilment === 'delivery' ? null : 'Choose pick-up or delivery'
    case 'day': {
      if (!draft.day) return 'Choose a day'
      const option = dayOptions(draft.fulfilment, now).find((o) => o.day === draft.day)
      if (!option) return 'Choose another day'
      return option.disabled ? `${option.reason}. Choose another day` : null
    }
    case 'address':
      return draft.fulfilment !== 'delivery' || draft.address.trim() ? null : 'Add the delivery address'
    case 'payment': {
      const option = paymentOptions(draft.fulfilment, draft.day, now).find((o) => o.id === draft.payment)
      if (!option) return "Choose how you'll pay"
      return option.disabled ? `${option.reason}. Choose another way to pay` : null
    }
    case 'note':
      return null
  }
}

export function validate(draft: OrderDraft, now: Date = new Date()): Partial<Record<keyof OrderDraft, string>> {
  const fields: (keyof OrderDraft)[] = ['name', 'phone', 'fulfilment', 'day', 'address', 'payment', 'note']
  const errors: Partial<Record<keyof OrderDraft, string>> = {}
  for (const field of fields) {
    const error = fieldError(field, draft, now)
    if (error) errors[field] = error
  }
  return errors
}
