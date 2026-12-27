import shop from '../config/shop.json'
import { clock } from '../lib/rules'

const time = (hour: number) => clock(hour).replace(' ', '\u00a0')

export function HowToOrder() {
  const steps = [
    ['Choose your toys', 'Add them to your basket with the design and quantity you want.'],
    ['Fill up the order form', 'Tell us your name, mobile number, pick-up or delivery, and how you’ll pay.'],
    ['Wait for our reply', 'We check stock, then send your total and the payment details.'],
    [`Pay within ${shop.payWithinMinutes} minutes`, 'We hold your toys for that long. After that they go to the next buyer.'],
    ['Pick up or delivery', `Collect in ${shop.city}, or we send it to you. The delivery fee is yours to pay.`],
  ]
  return (
    <section className="how" id="how-to-order" aria-labelledby="how-title">
      <div>
        <h2 id="how-title">How to order</h2>
        <ol>
          {steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ol>
      </div>
      <div className="rules">
        <h3>Before you order</h3>
        <ul>
          <li>Cash is for same-day pick-up only, until {time(shop.pickupCutoffHour)}.</li>
          <li>Can’t make it by {time(shop.pickupCutoffHour)}? Pay online and we can deliver the same day until {time(shop.deliveryCutoffHour)}.</li>
          <li>For a later day, pay in full online first.</li>
          <li>Collect paid orders within {shop.claimWithinDays} days unless we’ve agreed otherwise.</li>
          <li>No cash on delivery.</li>
          <li>No cancellations, returns or exchanges for a change of mind.</li>
        </ul>
      </div>
    </section>
  )
}
