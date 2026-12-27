import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { pricesVary, products } from './config/products'
import shop from './config/shop.json'
import { BasketProvider } from './lib/basket'
import { peso } from './lib/money'

export const render = () =>
  renderToString(
    <StrictMode>
      <BasketProvider>
        <App />
      </BasketProvider>
    </StrictMode>,
  )

/** What a chat shows when someone shares a toy. Each one becomes a small page, because Facebook ignores everything after the # in an address. */
export const shared = products.map((p) => ({
  id: p.id,
  title: p.name,
  description: `${p.price === null ? '' : `${pricesVary(p) ? 'From ' : ''}${peso(p.price)}. `}${p.blurb}`,
  site: shop.name,
}))
