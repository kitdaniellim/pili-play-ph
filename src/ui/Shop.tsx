import { useLayoutEffect, useRef, useState } from 'react'
import { categories, products, wideTiles } from '../config/products'
import { useBasket } from '../lib/basket'
import { messengerLink } from '../lib/message'
import { peso } from '../lib/money'
import { transition } from '../lib/router'
import type { CategoryId, Product } from '../lib/types'
import { Pic, Stepper } from './bits'

type Filter = CategoryId | 'all'
const tabs: { id: Filter; name: string }[] = [{ id: 'all', name: 'All' }, ...categories]

export function Shop() {
  const [filter, setFilter] = useState<Filter>('all')
  const bar = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLUListElement>(null)
  const shown = products.filter((p) => filter === 'all' || p.category === filter)

  // The pill's front edge leads and its back edge catches up, so it reads as one thing sliding.
  useLayoutEffect(() => {
    const place = () => {
      const el = bar.current
      const on = el?.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (!el || !on) return
      const left = on.offsetLeft
      // Measured from the visible box, so it goes negative for tabs scrolled out of view.
      const right = el.clientWidth - left - on.offsetWidth
      el.dataset.dir = left > parseFloat(el.style.getPropertyValue('--l') || '0') ? 'right' : 'left'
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
        {shown.map((p) => <Card key={p.id} toy={p} wide={filter === 'all' && wideTiles.has(p.id)} />)}
      </ul>
    </section>
  )
}

function Card({ toy, wide }: { toy: Product; wide: boolean }) {
  const { qtyOf, setQty } = useBasket()
  const qty = qtyOf(toy.id)
  const front = toy.photos[0]!
  const back = toy.photos[1] ?? toy.variants?.[1]?.photo
  const sizes = wide ? '(min-width: 900px) 800px, 100vw' : '(min-width: 900px) 400px, 50vw'
  return (
    <li className={wide ? 'card wide' : 'card'} style={{ '--vt': `card-${toy.id}` } as React.CSSProperties}>
      <a className="card-photo" href={`#/toy/${toy.id}`} tabIndex={-1} aria-hidden="true">
        <Pic photo={front} sizes={sizes} data-card-photo={toy.id} />
        {back && <Pic className="second" photo={back} sizes={sizes} />}
      </a>
      <div className="card-text">
        <h3><a href={`#/toy/${toy.id}`}>{toy.name}</a></h3>
        <p className="price">{toy.price === null ? 'Ask for price' : peso(toy.price)}</p>
        {toy.price === null ? (
          <a className="button small quiet" href={messengerLink(`Hi! How much is the ${toy.name}?`)} target="_blank" rel="noreferrer">Ask<span className="sr"> about {toy.name}, opens Messenger</span></a>
        ) : toy.variants ? (
          <a className="button small quiet" href={`#/toy/${toy.id}`}>{toy.variants.length} {toy.variantLabel?.toLowerCase()}s<span className="sr"> of {toy.name}</span></a>
        ) : qty > 0 ? (
          <Stepper qty={qty} label={toy.name} onChange={(q) => setQty(toy.id, undefined, q)} />
        ) : (
          <button type="button" className="button small" onClick={() => setQty(toy.id, undefined, 1)}>Add<span className="sr"> {toy.name} to basket</span></button>
        )}
      </div>
    </li>
  )
}
