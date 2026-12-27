import { describe, expect, test } from 'vitest'
import { dayOptions, fieldError, normalisePhone, paymentOptions, shopNow, validate } from './rules'
import type { OrderDraft } from './types'

/** A moment given as shop (Manila, UTC+8) time. */
const at = (time: string, day = '2026-12-27') => new Date(`${day}T${time}:00+08:00`)
const draft: OrderDraft = {
  name: 'Ana', phone: '09171234567', fulfilment: 'pickup', day: '2026-12-27', address: '', payment: 'cash', note: '',
}

describe('shop time', () => {
  test('does not follow the visitor time zone near midnight', () => {
    // 11:30 AM on Dec 27 in New York is already Dec 28 in the shop.
    expect(shopNow(new Date('2026-12-27T11:30:00-05:00'))).toEqual({ day: '2026-12-28', hour: 0, minute: 30 })
    expect(shopNow(at('23:59'))).toEqual({ day: '2026-12-27', hour: 23, minute: 59 })
    expect(shopNow(at('00:00', '2027-01-01'))).toEqual({ day: '2027-01-01', hour: 0, minute: 0 })
  })
})

describe('days', () => {
  test('today plus three days, across the month', () => {
    expect(dayOptions('pickup', at('10:00')).map((o) => [o.day, o.label])).toEqual([
      ['2026-12-27', 'Today'],
      ['2026-12-28', 'Tomorrow'],
      ['2026-12-29', 'Tue, Dec 29'],
      ['2026-12-30', 'Wed, Dec 30'],
    ])
  })
  test('across the year', () => {
    expect(dayOptions('pickup', at('10:00', '2026-12-30')).map((o) => o.day)).toEqual([
      '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02',
    ])
    expect(dayOptions('pickup', at('10:00', '2026-12-30'))[2]?.label).toBe('Fri, Jan 1')
  })
  test.each([
    ['pickup', '19:59', false],
    ['pickup', '20:00', true],
    ['delivery', '20:00', false],
    ['delivery', '20:59', false],
    ['delivery', '21:00', true],
  ] as const)('%s at %s: today disabled %s', (fulfilment, time, disabled) => {
    const [today, tomorrow] = dayOptions(fulfilment, at(time))
    expect(today?.disabled).toBe(disabled)
    expect(tomorrow?.disabled).toBe(false)
  })
  test('reasons use the configured hour', () => {
    expect(dayOptions('pickup', at('20:00'))[0]?.reason).toBe('Pick-up closes at 8:00 PM')
    expect(dayOptions('delivery', at('21:00'))[0]?.reason).toBe('Delivery closes at 9:00 PM')
  })
})

describe('payments', () => {
  const cash = (...args: Parameters<typeof paymentOptions>) => paymentOptions(...args).find((o) => o.id === 'cash')
  test('cash is for same-day pick-up', () => {
    expect(cash('pickup', '2026-12-27', at('10:00'))?.disabled).toBe(false)
    expect(cash('pickup', '', at('10:00'))?.disabled).toBe(false)
    expect(cash('pickup', '', at('19:59'))?.disabled).toBe(false)
    expect(cash('pickup', '', at('20:00'))?.disabled).toBe(true)
    expect(cash('pickup', '2026-12-28', at('10:00'))).toMatchObject({
      disabled: true, reason: 'Cash is for same-day pick-up only',
    })
    expect(cash('delivery', '2026-12-27', at('10:00'))?.disabled).toBe(true)
    expect(cash('delivery', '', at('10:00'))?.disabled).toBe(true)
  })
  test('online payments are always open', () => {
    expect(paymentOptions('delivery', '2026-12-28', at('22:00')).filter((o) => !o.disabled).map((o) => o.id))
      .toEqual(['gcash', 'maribank', 'bank'])
  })
})

describe('phone', () => {
  test.each([
    '09611255913', '+639611255913', '639611255913', '9611255913',
    '0961 125 5913', '0961-125-5913', '(0961) 125 5913', '+63 (961) 125-5913',
  ])('accepts %s', (input) => expect(normalisePhone(input)).toBe('0961 125 5913'))
  test.each(['', 'abc', '0961125591', '096112559134', '08611255913', '+09611255913', '+19611255913', '0961a255913'])(
    'rejects %s',
    (input) => expect(normalisePhone(input)).toBeNull(),
  )
})

describe('validate', () => {
  test('accepts a good cash pick-up, note optional', () => {
    expect(validate(draft, at('19:59'))).toEqual({})
  })
  test('reports an empty form', () => {
    expect(validate({ ...draft, name: ' ', phone: '', day: '', payment: '', fulfilment: 'delivery' }, at('10:00'))).toEqual({
      name: 'Add your name',
      phone: 'Use an 11-digit mobile number, like 0917 123 4567',
      day: 'Choose a day',
      address: 'Add the delivery address',
      payment: "Choose how you'll pay",
    })
  })
  test('a day that has closed or passed is an error', () => {
    expect(fieldError('day', draft, at('20:00'))).toBe('Pick-up closes at 8:00 PM. Choose another day')
    expect(fieldError('day', draft, at('00:00', '2026-12-28'))).toBe('Choose another day')
    expect(fieldError('day', { ...draft, day: '2026-12-31' }, at('10:00'))).toBe('Choose another day')
  })
  test('cash with delivery or a later day is an error', () => {
    const message = 'Cash is for same-day pick-up only. Choose another way to pay'
    expect(fieldError('payment', { ...draft, fulfilment: 'delivery' }, at('10:00'))).toBe(message)
    expect(fieldError('payment', { ...draft, day: '2026-12-28' }, at('10:00'))).toBe(message)
  })
})
