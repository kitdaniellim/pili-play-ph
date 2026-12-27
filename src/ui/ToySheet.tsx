import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { priceOf } from '../config/products'
import shop from '../config/shop.json'
import { useBasket } from '../lib/basket'
import { flyToBasket } from '../lib/fly'
import { messengerLink } from '../lib/message'
import { peso } from '../lib/money'
import { closeToy } from '../lib/router'
import type { Product } from '../lib/types'
import { AddOrStep, arrowKeys, photoUrl, Pic, Price, Tile, useJustAdded } from './bits'

export function ToySheet({ toy }: { toy: Product }) {
  const { qtyOf, setQty } = useBasket()
  const dialog = useRef<HTMLDialogElement>(null)
  const slides = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [variantId, setVariantId] = useState(() => (toy.variants?.find((v) => qtyOf(toy.id, v.id) > 0) ?? toy.variants?.[0])?.id)
  const [slide, setSlide] = useState(0)
  const variant = toy.variants?.find((v) => v.id === variantId)
  const art = variant?.tile ?? toy.tile
  const qty = qtyOf(toy.id, variant?.id)
  const price = priceOf(toy, variant?.id)
  const count = toy.photos.length + 1
  const anyInBasket = toy.variants ? toy.variants.some((v) => qtyOf(toy.id, v.id) > 0) : qty > 0
  // "Order now" waits a moment, so the second half of a double tap can't land on it.
  const [added, justAdded] = useJustAdded()

  useLayoutEffect(() => {
    const d = dialog.current
    d?.showModal()
    // Start on the toy's name, so a screen reader says what opened.
    title.current?.focus({ preventScroll: true })
    return () => d?.close()
  }, [])

  const [shared, setShared] = useState(false)
  useEffect(() => { if (!shared) return; const t = setTimeout(() => setShared(false), 2000); return () => clearTimeout(t) }, [shared])
  const share = async () => {
    const link = { title: `${toy.name}, ${shop.name}`, url: location.href }
    try {
      if (navigator.share) await navigator.share(link)
      else { await navigator.clipboard.writeText(link.url); setShared(true) }
    } catch { /* closed the share sheet */ }
  }

  const show = (i: number) => slides.current?.scrollTo({ left: i * slides.current.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  const change = (q: number) => {
    if (q > qty) flyToBasket(slides.current?.querySelector('.tile'))
    if (qty === 0) justAdded()
    setQty(toy.id, variant?.id, q)
  }

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="toy-name"
      onCancel={(e) => { e.preventDefault(); closeToy() }}
      onClick={(e) => { if (e.target === e.currentTarget) closeToy() }}
    >
      <div className="sheet-top"><button type="button" className="close" onClick={closeToy}><span className="on-desk">Close</span><span className="on-phone">All toys</span></button></div>
      <div className="sheet-body">
        <div className="sheet-photos">
          <div className="slides" ref={slides} tabIndex={count > 1 ? 0 : undefined} role={count > 1 ? 'region' : undefined} aria-label={count > 1 ? 'Photos' : undefined}
            onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
            <Tile key={variant?.id} art={art} className={toy.variants ? 'swap' : ''} sizes="(min-width: 900px) 600px, 100vw" large named />
            {toy.photos.map((p) => <figure key={p.src} className={toy.tile.bg}><Pic photo={p} sizes="(min-width: 900px) 600px, 100vw" /></figure>)}
          </div>
          {count > 1 && (
            <div className="thumbs" onKeyDown={arrowKeys}>
              <button type="button" aria-label={art.alt} aria-pressed={slide === 0} tabIndex={slide === 0 ? 0 : -1} onFocus={() => show(0)} onClick={() => show(0)}><Tile art={art} sizes="80px" /></button>
              {toy.photos.map((p, i) => (
                <button key={p.src} type="button" aria-label={p.alt} aria-pressed={slide === i + 1} tabIndex={slide === i + 1 ? 0 : -1} onFocus={() => show(i + 1)} onClick={() => show(i + 1)}><Pic photo={{ src: p.src, alt: '' }} sizes="80px" /></button>
              ))}
            </div>
          )}
        </div>
        <div className="sheet-text">
          <h2 id="toy-name" tabIndex={-1} ref={title}>{toy.name}</h2>
          <p className="price big">{price === null ? 'Ask for price' : <Price of={price} />}{toy.age && <span>Ages {toy.age}</span>}</p>
          {toy.safety && <p className="safety">{toy.safety}</p>}
          {toy.variants && (
            <fieldset className="variants">
              <legend>Choose a {toy.variantLabel?.toLowerCase()}</legend>
              <div className={toy.variants.length > 4 ? 'variant-grid' : 'variant-grid few'}>
                {toy.variants.map((v) => (
                  <label key={v.id}>
                    <input type="radio" name="variant" checked={v.id === variantId} onChange={() => { setVariantId(v.id); show(0) }} />
                    <img src={photoUrl(v.pick, 's')} alt="" loading="lazy" />
                    <span>{v.name}{/^\d/.test(v.detail ?? '') && <small>{v.detail}</small>}{qtyOf(toy.id, v.id) > 0 && <small className="in">In basket</small>}</span>
                  </label>
                ))}
              </div>
              {!/^\d/.test(variant?.detail ?? '') && <p className="variant-detail" aria-live="polite">{variant?.detail}</p>}
            </fieldset>
          )}
          <p className="blurb">{toy.blurb}</p>
          <h3>In the box</h3>
          <ul className="includes">{toy.includes.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="share"><button type="button" className="link" onClick={() => void share()}>{shared ? 'Link copied' : 'Share this toy'}</button></p>
          <div className="sheet-buy">
            {price === null ? (
              <a className="button" href={messengerLink(`Hi! What’s the price of ${toy.name}?`)} target="_blank" rel="noreferrer">Ask on Messenger</a>
            ) : (
              <>
                <AddOrStep key={variant?.id} qty={qty} label={[toy.name, variant?.name].filter(Boolean).join(', ')} onChange={change}>Add to basket, {peso(price)}</AddOrStep>
                {anyInBasket && !added && <a className={qty > 0 ? 'button' : 'link'} href="#/order">Order now</a>}
              </>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
