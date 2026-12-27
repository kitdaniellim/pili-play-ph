import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import { BasketProvider } from './lib/basket'

export const render = () =>
  renderToString(
    <StrictMode>
      <BasketProvider>
        <App />
      </BasketProvider>
    </StrictMode>,
  )
