import { useEffect, useState, type MouseEvent } from 'react'
import { findProduct } from './config/products'
import { startScroll, useRoute } from './lib/router'
import { BasketBar } from './ui/BasketBar'
import { BasketDrawer } from './ui/BasketDrawer'
import { Footer } from './ui/Footer'
import { Header } from './ui/Header'
import { Hero } from './ui/Hero'
import { HowToOrder } from './ui/HowToOrder'
import { OrderPage } from './ui/OrderPage'
import { SentPage } from './ui/SentPage'
import { Shop } from './ui/Shop'
import { Story } from './ui/Story'
import { ToySheet } from './ui/ToySheet'
import { Xylophone } from './ui/Xylophone'

/** Moves focus past the header without changing the address, which would change the page. */
function skip(e: MouseEvent) {
  e.preventDefault()
  const target = document.getElementById('shop') ?? document.querySelector('main')
  target?.setAttribute('tabindex', '-1')
  target?.focus()
}

export function App() {
  const route = useRoute()
  const [basketOpen, setBasketOpen] = useState(false)
  const toy = route.page === 'toy' ? findProduct(route.id) : undefined

  useEffect(() => setBasketOpen(false), [route])
  useEffect(startScroll, [])

  return (
    <>
      <a className="skip" href="#main" onClick={skip}>Skip to content</a>
      <Header onBasket={() => setBasketOpen(true)} />
      {route.page === 'order' ? (
        <OrderPage />
      ) : route.page === 'sent' ? (
        <SentPage id={route.id} />
      ) : (
        <main id="main">
          <Hero />
          <Shop />
          <Xylophone />
          <HowToOrder />
          <Story />
        </main>
      )}
      <Footer />
      {(route.page === 'home' || route.page === 'toy') && <BasketBar onOpen={() => setBasketOpen(true)} />}
      {toy && <ToySheet key={toy.id} toy={toy} />}
      <BasketDrawer open={basketOpen} onClose={() => setBasketOpen(false)} />
    </>
  )
}
