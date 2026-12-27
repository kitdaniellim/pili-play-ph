import { useEffect, useState } from 'react'
import { findProduct } from './config/products'
import { useRoute } from './lib/router'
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

export function App() {
  const route = useRoute()
  const [basketOpen, setBasketOpen] = useState(false)
  const section = route.page === 'home' ? route.section : undefined
  const toy = route.page === 'toy' ? findProduct(route.id) : undefined

  useEffect(() => setBasketOpen(false), [route])
  useEffect(() => {
    if (section) document.getElementById(section)?.scrollIntoView()
  }, [section])

  return (
    <>
      <a className="skip" href="#shop">Skip to toys</a>
      <Header onBasket={() => setBasketOpen(true)} />
      {route.page === 'order' ? (
        <OrderPage />
      ) : route.page === 'sent' ? (
        <SentPage id={route.id} />
      ) : (
        <main>
          <Hero />
          <Shop />
          <Story />
          <HowToOrder />
        </main>
      )}
      <Footer />
      {toy && <ToySheet key={toy.id} toy={toy} />}
      <BasketDrawer open={basketOpen} onClose={() => setBasketOpen(false)} />
    </>
  )
}
