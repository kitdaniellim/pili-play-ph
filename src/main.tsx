import '@fontsource-variable/gabarito'
import '@fontsource-variable/figtree'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { BasketProvider, savedCount } from './lib/basket'
import { currentRoute } from './lib/router'
import './styles.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BasketProvider>
      <App />
    </BasketProvider>
  </StrictMode>
)

// The build writes the empty-basket home page into index.html. When that is what this visitor
// should see, React takes it over in place; otherwise it draws the right page from scratch.
if (root.hasChildNodes() && currentRoute().page === 'home' && savedCount() === 0) hydrateRoot(root, app)
else {
  if (savedCount() > 0) document.documentElement.classList.add('calm')
  createRoot(root).render(app)
}
requestAnimationFrame(() => document.documentElement.classList.remove('wait'))
