import shop from '../config/shop.json'
import { clock } from '../lib/rules'

const time = (hour: number) => clock(hour).replace(' ', '\u00a0')

export function HowToOrder() {
  const steps = [
    ['Choose your toys', 'Put them in your basket with the design you want.'],
    ['Send the order form', `It opens in our Messenger, already typed. We check stock and reply with your total, usually ${shop.samples.replyTime}.`],
    ['Pay, then get your toys', `Pay online within ${shop.payWithinMinutes}\u00a0minutes of our reply, or bring cash if you pick up the same day.`],
  ]
  return (
    <section className="how" id="how-to-order" aria-labelledby="how-title">
      <h2 id="how-title">How to order</h2>
      <ol>
        {steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
      </ol>
      <ul className="rules" aria-label="Good to know">
        <li>Pick up in {shop.city} until {time(shop.pickupCutoffHour)}. We keep paid toys for {shop.claimWithinDays} days.</li>
        <li>Delivery in {shop.samples.deliveryAreas} is about {shop.samples.deliveryFee}, paid online. Same-day orders can go out until {time(shop.deliveryCutoffHour)}.</li>
        <li>Broken or incomplete? Send a photo within {shop.samples.damageDays} days and we’ll replace or refund it. No returns for a change of mind.</li>
      </ul>
    </section>
  )
}
