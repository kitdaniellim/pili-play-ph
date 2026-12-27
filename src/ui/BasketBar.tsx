import { useBasket } from '../lib/basket'
import { Price } from './bits'

/** Phones only: once something is in the basket, the way on sits under the thumb. */
export function BasketBar({ onOpen }: { onOpen: () => void }) {
  const { count, total } = useBasket()
  if (count === 0) return null
  return (
    <div className="basket-bar">
      <button type="button" data-basket onClick={onOpen}>{count} {count === 1 ? 'toy' : 'toys'}, <b><Price of={total} /></b></button>
      <a className="button" href="#/order">Order now</a>
    </div>
  )
}
