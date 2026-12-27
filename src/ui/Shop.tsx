import { useLayoutEffect, useRef, useState } from 'react'
import { categories, pricesVary, products } from '../config/products'
import shop from '../config/shop.json'
import { useBasket } from '../lib/basket'
import { flyToBasket } from '../lib/fly'
import { messengerLink } from '../lib/message'
import { peso } from '../lib/money'
import { transition } from '../lib/router'
import type { CategoryId, Product } from '../lib/types'
import { AddOrStep, Price, Tile } from './bits'

type Filter = CategoryId | 'all' | 'budget'
const tabs: { id: Filter; name: string }[] = [{ id: 'all', name: 'All' }, { id: 'budget', name: `Under ${peso(shop.giftBudget)}` }, ...categories]
const fits = (p: Product, f: Filter) => f === 'all' || (f === 'budget' ? p.price !== null && p.price < shop.giftBudget : p.category === f)

export function Shop() {
  const [filter, setFilter] = useState<Filter>('all')
  const bar = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLUListElement>(null)
  const shown = products.filter((p) => fits(p, filter))

  // The pill's front edge leads and its back edge catches up, so it reads as one thing sliding.
  useLayoutEffect(() => {
    const place = () => {
      const el = bar.current
      const on = el?.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (!el || !on) return
      const left = on.offsetLeft
      // Measured from the visible box, so it goes negative for tabs scrolled out of view.
      const right = el.clientWidth - left - on.offsetWidth
      const before = el.style.getPropertyValue('--l')
      // No slide the first time: until then the chosen tab colours itself.
      if (before) el.dataset.dir = left > parseFloat(before) ? 'right' : 'left'
      el.dataset.ready = ''
      el.style.setProperty('--l', `${left}px`)
      el.style.setProperty('--r', `${right}px`)
    }
    place()
    document.fonts?.ready.then(place)
    addEventListener('resize', place)
    return () => removeEventListener('resize', place)
  }, [filter])

  const choose = (id: Filter) => {
    if (id === filter) return
    grid.current?.classList.add('reflow')
    void transition(() => setFilter(id)).then(() => grid.current?.classList.remove('reflow'))
  }

  return (
    <section className="shop" id="shop" aria-labelledby="shop-title">
      <div className="shop-head">
        <h2 id="shop-title">Toys</h2>
        <div className="tabs-wrap">
          <div className="tabs" ref={bar} role="group" aria-label="Filter toys">
            <span className="pill" aria-hidden="true" />
            {tabs.map((t) => (
              <button key={t.id} type="button" aria-pressed={filter === t.id} onClick={(e) => { choose(t.id); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }}>
                {t.name}
              </button>
            ))}
          </div>
        </div>
        <p className="sr" role="status">{shown.length} toys</p>
      </div>
      <ul className="grid" ref={grid}>
        {shown.map((p) => <Card key={p.id} toy={p} wide={filter === 'all' && !!p.wide} />)}
      </ul>
    </section>
  )
}

function Card({ toy, wide }: { toy: Product; wide: boolean }) {
  const { qtyOf, setQty } = useBasket()
  const card = useRef<HTMLLIElement>(null)
  const change = (qty: number) => {
    if (qty > qtyOf(toy.id)) flyToBasket(card.current?.querySelector('.tile'))
    setQty(toy.id, undefined, qty)
  }
  return (
    <li ref={card} className={wide ? 'card wide' : 'card'} style={{ '--vt': `card-${toy.id}` } as React.CSSProperties}>
      <a className="card-art" href={`#/toy/${toy.id}`} tabIndex={-1} aria-hidden="true">
        <Tile art={(wide && toy.wide) || toy.tile} sizes={wide ? '(min-width: 900px) 600px, 100vw' : '(min-width: 900px) 430px, 50vw'} data-card-photo={toy.id} className={toy.round ? 'round' : ''} />
      </a>
      <div className="card-text">
        <h3><a href={`#/toy/${toy.id}`}>{toy.name}</a></h3>
        <p className="facts">{toy.facts}</p>
        <p className="price">{toy.price === null ? 'Ask for price' : <>{pricesVary(toy) && 'From '}<Price of={toy.price} /></>}{toy.age && <span>Ages {toy.age.replace(' and up', '+')}</span>}</p>
        {toy.price === null ? (
          <a className="button small quiet" href={messengerLink(`Hi! What’s the price of ${toy.name}?`)} target="_blank" rel="noreferrer">Ask<span className="sr"> about {toy.name}, opens Messenger</span></a>
        ) : toy.variants ? (
          <a className="button small quiet" href={`#/toy/${toy.id}`}>Choose {toy.variantLabel?.toLowerCase()}<span className="sr"> of {toy.name}</span></a>
        ) : (
          <AddOrStep qty={qtyOf(toy.id)} label={toy.name} onChange={change}>Add<span className="sr"> {toy.name} to basket</span></AddOrStep>
        )}
      </div>
    </li>
  )
}
