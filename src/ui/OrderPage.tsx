import { useEffect, useRef, useState, type FormEvent } from 'react'
import shop from '../config/shop.json'
import { useBasket } from '../lib/basket'
import { messengerLink, orderMessage } from '../lib/message'
import { createOrder, saveOrder } from '../lib/orders'
import { useLatestOrder } from '../lib/latest'
import { afterPress } from '../lib/press'
import { go } from '../lib/router'
import { clock, dayLabel, dayOptions, fieldError, normalisePhone, paymentOptions, validate } from '../lib/rules'
import type { OrderDraft } from '../lib/types'
import { BasketLines } from './BasketLines'
import { PageTitle, Price } from './bits'

const DRAFT = 'pili.draft'
const REPLACES = 'pili.replaces'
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
/** Remembers which order is being changed, so the shop doesn't pack both. */
export function setReplaces(id: string | null) {
  try { if (id) sessionStorage.setItem(REPLACES, id); else sessionStorage.removeItem(REPLACES) } catch { /* private mode */ }
}
function getReplaces() {
  try { return sessionStorage.getItem(REPLACES) ?? undefined } catch { return undefined }
}

type Errors = Partial<Record<keyof OrderDraft, string>>

export function OrderPage() {
  const { lines, total, replace } = useBasket()
  const [draft, setDraft] = useState(loadDraft)
  const [errors, setErrors] = useState<Errors>({})
  const [now, setNow] = useState(() => new Date())
  const [replaces, setReplacing] = useState(getReplaces)
  const form = useRef<HTMLFormElement>(null)
  const latest = useRef(draft)
  latest.current = draft

  useEffect(() => { document.title = `Order form: ${shop.name}`; return () => { document.title = `${shop.name}: wooden toys and puzzles in ${shop.city}` } }, [])
  // Keeps "Today" honest when the page is still open at closing time.
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(t) }, [])
  useEffect(() => saveDraft(draft), [draft])

  const last = useLatestOrder(lines.length === 0)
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
    if (Object.keys(found).length) {
      // The first problem in the order people see them
      const el = [...(form.current?.elements ?? [])].find((x): x is HTMLInputElement => x instanceof HTMLElement && (x.getAttribute('name') ?? '') in found && !x.matches(':disabled'))
      el?.focus({ preventScroll: true })
      el?.closest('.field')?.scrollIntoView({ block: 'center' })
      return
    }
    const order = { ...createOrder(draft, lines.map(({ productId, variantId, name, variant, qty, price }) => ({ productId, variantId, name, variant, qty, price })), at), replaces }
    const text = orderMessage(order)
    // Copy and open inside the tap itself, or browsers block both.
    navigator.clipboard?.writeText(text).catch(() => {})
    window.open(messengerLink(text), '_blank', 'noopener')
    setReplaces(null)
    void saveOrder(order).then(() => { replace([]); go(`#/order/${order.id}`) })
  }

  if (lines.length === 0)
    return (
      <main className="order empty-order" id="main">
        {last ? (
          <>
            <PageTitle key={last.id}>Your order is ready</PageTitle>
            <p>If you haven’t yet, press send in Messenger so we get order {last.id}.</p>
            <p className="sent-actions"><a className="button" href={`#/order/${last.id}`}>See my order</a><a className="link" href="#shop">Shop toys</a></p>
          </>
        ) : (
          <>
            <PageTitle key="empty">Order form</PageTitle>
            <p>Your basket is empty. Add a toy first.</p>
            <a className="button" href="#shop">Shop toys</a>
          </>
        )}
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
    <main className="order" id="main">
      <PageTitle key="form">Order form</PageTitle>
      {replaces && <p className="changing">You’re changing order {replaces}. <button type="button" className="link" onClick={() => { setReplaces(null); setReplacing(undefined) }}>Make a new order instead</button></p>}
      <section className="order-summary" aria-label="Your toys">
        <BasketLines />
        <p className="total"><span>Toys</span><b><Price of={total} /></b></p>
        {draft.fulfilment === 'delivery' && <p className="total fee"><span>Delivery fee</span><span>About {shop.samples.deliveryFee}</span></p>}
        <dl aria-hidden="true">
          {[
            ['Name', draft.name.trim()],
            ['Mobile', normalisePhone(draft.phone)],
            [draft.fulfilment === 'delivery' ? 'Deliver on' : 'Pick up', draft.day && dayLabel(draft.day)],
            ['Address', draft.fulfilment === 'delivery' && draft.address.trim()],
            ['Payment', payments.find((p) => p.id === draft.payment)?.name],
            ['Note', draft.note.trim()],
          ].map(([term, value]) => value && <div key={String(term)}><dt>{term}</dt><dd>{value}</dd></div>)}
        </dl>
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
            {([['pickup', 'Pick up', shop.city], ['delivery', 'Delivery', `About ${shop.samples.deliveryFee}`]] as const).map(([id, name, detail]) => (
              <label key={id} className="choice">
                <input type="radio" name="fulfilment" checked={draft.fulfilment === id} onChange={() => set({ fulfilment: id })} />
                <span>{name}<small>{detail}</small></span>
              </label>
            ))}
          </div>
          {draft.fulfilment === 'pickup' && <p className="hint">{shop.address}, until {clock(shop.pickupCutoffHour)}. <a href={shop.mapUrl} target="_blank" rel="noreferrer">Map</a></p>}
          {draft.fulfilment === 'delivery' && <p className="hint">We deliver in {shop.samples.deliveryAreas}. We confirm the exact fee before you pay.</p>}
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
          <p>Messenger opens with your order typed in. Press send there, and we’ll check stock and reply {shop.samples.replyTime} with your total{draft.fulfilment === 'delivery' && ', delivery fee included'}. {draft.payment === 'cash' ? 'Bring your cash after that.' : `${draft.payment ? 'You' : 'If you pay online, you'} then have ${shop.payWithinMinutes} minutes to pay.`}</p>
          <p className="fine">You’ll be chatting with <a href={shop.facebookUrl} target="_blank" rel="noreferrer">our Facebook page</a>. If a toy arrives broken or incomplete, we replace or refund it. No returns for a change of mind.</p>
        </div>
      </form>
    </main>
  )
}
