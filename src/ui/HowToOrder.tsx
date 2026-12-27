import { useEffect, useRef, type ReactNode } from 'react'
import { findProduct } from '../config/products'
import shop from '../config/shop.json'
import { currentRoute } from '../lib/router'
import { clock } from '../lib/rules'
import { useSeen } from '../lib/seen'
import { ChooseScene, ClockArt, GetScene, MendedArt, SendScene, StepNumber, TruckArt } from './scenes'

/** What the reply in the drawing says: the set and the puzzle at today's prices. */
const total = ['eight-in-one', 'jigsaw'].reduce((sum, id) => sum + (findProduct(id)?.price ?? 0), 0)
const time = (hour: number) => clock(hour).replace(' ', '\u00a0')

function Step({ n, art, title, children }: { n: 1 | 2 | 3; art: ReactNode; title: string; children?: ReactNode }) {
  const stand = useRef<HTMLDivElement>(null)
  const seen = useSeen(stand, 0.7)
  return <li className={seen}><div className="stand" ref={stand}>{art}</div><h3><StepNumber n={n} />{title}</h3>{children && <p>{children}</p>}</li>
}

export function HowToOrder() {
  const rules = useRef<HTMLDetailsElement>(null)
  // After mounting, because the pre-built page is always closed and React leaves that attribute alone.
  useEffect(() => {
    const route = currentRoute()
    if (rules.current && route.page === 'home' && route.section === 'delivery') rules.current.open = true
  }, [])
  const s = shop.samples
  return (
    <section className="how" id="how-to-order" aria-labelledby="how-title">
      <h2 id="how-title">How to order</h2>
      <ol>
        <Step n={1} art={<ChooseScene />} title="Choose your toys" />
        <Step n={2} art={<SendScene total={total} />} title="Send the order form">It opens in Messenger, already typed. We reply with your total.</Step>
        <Step n={3} art={<GetScene />} title="Pay, then get your toys">Pay online, or in cash if you pick up the same day.</Step>
      </ol>
      <ul className="rules">
        <li><ClockArt hour={shop.pickupCutoffHour} />Pick up until {time(shop.pickupCutoffHour)}</li>
        <li><TruckArt /><span>Delivery {s.deliveryFee.split(/(₱)/).map((t, i) => (t === '₱' ? <span key={i} className="peso">₱</span> : t))}</span></li>
        <li><MendedArt />Broken toy? We replace it</li>
      </ul>
      <details id="delivery" ref={rules}>
        <summary>Delivery, pick-up and returns</summary>
        <dl>
          <div><dt>Pick-up</dt><dd>In {shop.city} until {time(shop.pickupCutoffHour)}. We keep paid toys for {shop.claimWithinDays} days.</dd></div>
          <div><dt>Delivery</dt><dd>{s.deliveryAreas}, about {s.deliveryFee}, paid online. Same-day orders can go out until {time(shop.deliveryCutoffHour)}.</dd></div>
          <div><dt>Paying</dt><dd>We check stock and reply, usually {s.replyTime}. Pay online within {shop.payWithinMinutes}{'\u00a0'}minutes of our reply.</dd></div>
          <div><dt>Returns</dt><dd>Broken or incomplete? Send a photo within {s.damageDays} days and we’ll replace or refund it. No returns for a change of mind.</dd></div>
        </dl>
      </details>
    </section>
  )
}
