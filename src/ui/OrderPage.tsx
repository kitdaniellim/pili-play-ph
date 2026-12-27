import { useEffect, useRef, useState, type FormEvent } from 'react'
import shop from '../config/shop.json'
import { useBasket } from '../lib/basket'
import { messengerLink, orderMessage } from '../lib/message'
import { peso } from '../lib/money'
import { createOrder, saveOrder } from '../lib/orders'
import { go } from '../lib/router'
import { dayOptions, fieldError, normalisePhone, paymentOptions, validate } from '../lib/rules'
import type { OrderDraft } from '../lib/types'
import { BasketLines } from './BasketLines'
import { PageTitle } from './bits'

const DRAFT = 'pili.draft'
const blank: OrderDraft = { name: '', phone: '', fulfilment: 'pickup', day: '', address: '', payment: '', note: '' }

function loadDraft(): OrderDraft {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(DRAFT) ?? '{}')
    const draft = { ...blank }
    if (saved && typeof saved === 'object')
      for (const k of Object.keys(blank) as (keyof OrderDraft)[]) {
        const v = (saved as Record<string, unknown>)[k]
        if (typeof v === 'string') Object.assign(draft, { [k]: v })
      }
    return draft
  } catch {
    return blank
  }
}

export function saveDraft(draft: OrderDraft) {
  try { sessionStorage.setItem(DRAFT, JSON.stringify(draft)) } catch { /* private mode */ }
}

/** Runs after the current press ends, so an error line can't push the button away from under a finger. */
let pressing = false
addEventListener('pointerdown', () => { pressing = true }, true)
for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { pressing = false }, true)
function afterPress(run: () => void) {
  if (pressing) addEventListener('pointerup', () => setTimeout(run), { once: true })
  else setTimeout(run)
}

type Errors = Partial<Record<keyof OrderDraft, string>>

export function OrderPage() {
  const { lines, total, replace } = useBasket()
  const [draft, setDraft] = useState(loadDraft)
  const [errors, setErrors] = useState<Errors>({})
  const [now, setNow] = useState(() => new Date())
  const form = useRef<HTMLFormElement>(null)
  const latest = useRef(draft)
  latest.current = draft

  useEffect(() => { document.title = `Order form: ${shop.name}`; return () => { document.title = `${shop.name}: learning toys and puzzles in ${shop.city}` } }, [])
  // Keeps "Today" honest when the page is still open at closing time.
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(t) }, [])
  useEffect(() => saveDraft(draft), [draft])

  const days = dayOptions(draft.fulfilment, now)
  const payments = paymentOptions(draft.fulfilment, draft.day, now)

  const set = (patch: Partial<OrderDraft>) => {
    const next = { ...draft, ...patch }
    // Choices that the shop's rules no longer allow are cleared, not left to fail later.
    if (dayOptions(next.fulfilment, now).find((d) => d.day === next.day)?.disabled) next.day = ''
    if (paymentOptions(next.fulfilment, next.day, now).find((p) => p.id === next.payment)?.disabled) next.payment = ''
    setDraft(next)
    // Fix errors as they are typed away, but only raise new ones on leaving a field or sending.
    setErrors((e) => Object.fromEntries(Object.entries(e).flatMap(([k]) => { const m = fieldError(k as keyof OrderDraft, next, now); return m ? [[k, m]] : [] })))
  }
  // Leaving a field empty is not a mistake yet; Send points those out.
  const check = (field: keyof OrderDraft) => {
    if (!draft[field].trim()) return
    afterPress(() => {
      const message = fieldError(field, latest.current, new Date())
      setErrors((e) => { const { [field]: _, ...rest } = e; return message ? { ...rest, [field]: message } : rest })
    })
  }

  const send = (e: FormEvent) => {
    e.preventDefault()
    const at = new Date()
    setNow(at)
    const found = validate(draft, at)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      const el = form.current?.querySelector<HTMLElement>(`[name="${first}"]:not(:disabled)`)
      el?.focus({ preventScroll: true })
      el?.closest('.field')?.scrollIntoView({ block: 'center' })
      return
    }
    const order = createOrder(draft, lines.map(({ productId, variantId, name, variant, qty, price }) => ({ productId, variantId, name, variant, qty, price })), at)
    const text = orderMessage(order)
    // Copy and open inside the tap itself, or browsers block both.
    navigator.clipboard?.writeText(text).catch(() => {})
    window.open(messengerLink(text), '_blank', 'noopener')
    void saveOrder(order).then(() => { replace([]); go(`#/order/${order.id}`) })
  }

  if (lines.length === 0)
    return (
      <main className="order empty-order">
        <PageTitle key="empty">Order form</PageTitle>
        <p>Your basket is empty. Add a toy and the form will fill in the rest.</p>
        <a className="button" href="#shop">Shop toys</a>
      </main>
    )

  const props = (field: keyof OrderDraft) => ({
    name: field,
    value: draft[field],
    onBlur: () => check(field),
    'aria-invalid': !!errors[field],
    'aria-describedby': errors[field] ? `${field}-error` : undefined,
  })
  const error = (field: keyof OrderDraft) => errors[field] && <p className="error" id={`${field}-error`}>{errors[field]}</p>

  return (
    <main className="order">
      <PageTitle key="form">Order form</PageTitle>
      <section className="order-summary" aria-label="Your toys">
        <BasketLines />
        <p className="total"><span>Items</span><b>{peso(total)}</b></p>
        {draft.fulfilment === 'delivery' && <p className="total fee"><span>Delivery fee</span><span>Quoted in chat</span></p>}
      </section>

      <form ref={form} onSubmit={send} noValidate>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" type="text" autoComplete="name" {...props('name')} onChange={(e) => set({ name: e.target.value })} />
          {error('name')}
        </div>
        <div className="field">
          <label htmlFor="phone">Mobile number</label>
          <input id="phone" type="tel" inputMode="tel" autoComplete="tel" {...props('phone')} onChange={(e) => set({ phone: e.target.value })}
            onBlur={() => { const tidy = normalisePhone(draft.phone); if (tidy) set({ phone: tidy }); else check('phone') }} />
          {error('phone')}
        </div>

        <fieldset className="field">
          <legend>Pick-up or delivery</legend>
          <div className="choices two">
            {([['pickup', 'Pick up', shop.city], ['delivery', 'Delivery', 'Fee paid by you']] as const).map(([id, name, detail]) => (
              <label key={id} className="choice">
                <input type="radio" name="fulfilment" checked={draft.fulfilment === id} onChange={() => set({ fulfilment: id })} />
                <span>{name}<small>{detail}</small></span>
              </label>
            ))}
          </div>
        </fieldset>

        {draft.fulfilment === 'delivery' && (
          <div className="field">
            <label htmlFor="address">Delivery address</label>
            <textarea id="address" rows={3} autoComplete="street-address" {...props('address')} onChange={(e) => set({ address: e.target.value })} />
            {error('address')}
          </div>
        )}

        <fieldset className="field" aria-describedby={errors.day ? 'day-error' : undefined}>
          <legend>Day</legend>
          <div className="choices days">
            {days.map((d) => (
              <label key={d.day} className="choice">
                <input type="radio" name="day" disabled={d.disabled} checked={draft.day === d.day} onChange={() => set({ day: d.day })} />
                <span>{d.label}</span>
              </label>
            ))}
          </div>
          {days.filter((d) => d.reason).map((d) => <p key={d.day} className="hint">{d.reason}.</p>)}
          {error('day')}
        </fieldset>

        <fieldset className="field" aria-describedby={errors.payment ? 'payment-error' : undefined}>
          <legend>Payment</legend>
          <div className="choices">
            {payments.map((p) => (
              <label key={p.id} className="choice">
                <input type="radio" name="payment" disabled={p.disabled} checked={draft.payment === p.id} onChange={() => set({ payment: p.id })} />
                <span>{p.name}{p.reason && <small>{p.reason}</small>}</span>
              </label>
            ))}
          </div>
          {error('payment')}
        </fieldset>

        <div className="field">
          <label htmlFor="note">Note <span className="optional">optional</span></label>
          <textarea id="note" rows={2} name="note" value={draft.note} onChange={(e) => set({ note: e.target.value })} />
        </div>

        <div className="send">
          <button type="submit" className="button">Send order on Messenger</button>
          <p>This copies your order and opens our chat. No cancellations, returns or exchanges for a change of mind.</p>
        </div>
      </form>
    </main>
  )
}
