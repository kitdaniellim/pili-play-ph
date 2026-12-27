import { useBasket } from '../lib/basket'
import { Basket } from './Basket'

export function Header({ onBasket }: { onBasket: () => void }) {
  const { count } = useBasket()
  return (
    <header className="top">
      <a className="logo" href="#/" aria-label="Pili Play PH, home" onClick={() => scrollTo({ top: 0 })}>
        <img src={`./mark.svg`} alt="" width="36" height="36" />
        <img className="wordmark" src={`./wordmark.webp`} alt="" width="892" height="289" />
      </a>
      <nav aria-label="Main">
        <a href="#shop">Toys</a>
        <a href="#how-to-order">How to order</a>
        <a href="#contact">Contact</a>
      </nav>
      <button type="button" className="basket-button" data-basket onClick={onBasket} aria-label={count > 0 ? `Basket, ${count} ${count === 1 ? 'toy' : 'toys'}` : 'Basket'}>
        <Basket blocks={count} />
        {count > 0 && <span key={count} className="count">{count}</span>}
      </button>
    </header>
  )
}
