import { useBasket } from '../lib/basket'

export function Header({ onBasket }: { onBasket: () => void }) {
  const { count } = useBasket()
  return (
    <header className="top">
      <a className="logo" href="#/" aria-label="Pili Play PH, home" onClick={() => scrollTo({ top: 0 })}>
        <img src={`${import.meta.env.BASE_URL}mark.svg`} alt="" width="36" height="36" />
        <img className="wordmark" src={`${import.meta.env.BASE_URL}wordmark.webp`} alt="" width="892" height="289" />
      </a>
      <nav aria-label="Main">
        <a href="#shop">Toys</a>
        <a href="#how-to-order">How to order</a>
        <a href="#contact">Contact</a>
      </nav>
      <button type="button" className="basket-button" onClick={onBasket}>
        Basket
        {count > 0 && <span key={count} className="count"><span className="sr">, </span>{count}<span className="sr"> items</span></span>}
      </button>
    </header>
  )
}
