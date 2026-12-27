import { useLayoutEffect, useRef, useState } from 'react'
import { useBasket } from '../lib/basket'
import { messengerLink } from '../lib/message'
import { peso } from '../lib/money'
import { closeToy } from '../lib/router'
import type { Photo, Product } from '../lib/types'
import { Pic, Stepper } from './bits'

export function ToySheet({ toy }: { toy: Product }) {
  const { qtyOf, setQty } = useBasket()
  const dialog = useRef<HTMLDialogElement>(null)
  const [variantId, setVariantId] = useState(toy.variants?.[0]?.id)
  const variant = toy.variants?.find((v) => v.id === variantId)
  const photos = toy.photos
  // Open on the same photo the card showed, so it can grow into place.
  const [photo, setPhoto] = useState<Photo>(photos[0]!)
  const qty = qtyOf(toy.id, variant?.id)

  useLayoutEffect(() => {
    const d = dialog.current
    d?.showModal()
    return () => d?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="toy-name"
      onCancel={(e) => { e.preventDefault(); closeToy() }}
      onClick={(e) => { if (e.target === e.currentTarget) closeToy() }}
    >
      <div className="sheet-body">
        <div className="sheet-photos">
          <div className="sheet-photo">
            <Pic photo={photo} sizes="(min-width: 900px) 620px, 100vw" eager />
          </div>
          {!toy.variants && photos.length > 1 && (
            <div className="thumbs">
              {photos.map((p) => (
                <button key={p.src} type="button" aria-label={p.alt} aria-pressed={p === photo} onClick={() => setPhoto(p)}>
                  <Pic photo={{ src: p.src, alt: '' }} sizes="80px" />
                </button>
              ))}
            </div>
          )}
          {toy.variants && (
            <fieldset className="variants">
              <legend>{toy.variantLabel}</legend>
              <div className="variant-grid">
                {toy.variants.map((v) => (
                  <label key={v.id}>
                    <input type="radio" name="variant" checked={v.id === variantId} onChange={() => { setVariantId(v.id); setPhoto(v.photo) }} onClick={() => setPhoto(v.photo)} />
                    <Pic photo={{ src: v.photo.src, alt: '' }} sizes="110px" />
                    <span>{v.name}</span>
                  </label>
                ))}
              </div>
              <p className="variant-detail" aria-live="polite">{variant?.detail}</p>
            </fieldset>
          )}
        </div>
        <div className="sheet-text">
          <h2 id="toy-name">{toy.name}</h2>
          <p className="price big">{toy.price === null ? 'Ask for price' : peso(toy.price)}</p>
          <p>{toy.blurb}</p>

          <h3>In the box</h3>
          <ul className="includes">{toy.includes.map((x) => <li key={x}>{x}</li>)}</ul>
          {(toy.age || toy.safety) && <p className="age">{toy.age && <>Ages {toy.age}. </>}{toy.safety}</p>}

          <div className="sheet-buy">
            {toy.price === null ? (
              <a className="button" href={messengerLink(`Hi! How much is the ${toy.name}?`)} target="_blank" rel="noreferrer">Ask on Messenger</a>
            ) : qty > 0 ? (
              <>
                <Stepper qty={qty} label={toy.name} onChange={(q) => setQty(toy.id, variant?.id, q)} />
                <a className="button" href="#/order">Order form</a>
              </>
            ) : (
              <button type="button" className="button" onClick={() => setQty(toy.id, variant?.id, 1)}>Add to basket</button>
            )}
          </div>
        </div>
        <button type="button" className="close" onClick={closeToy}>Close</button>
      </div>
    </dialog>
  )
}
