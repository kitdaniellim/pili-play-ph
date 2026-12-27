import { findProduct, lowestPrice } from '../config/products'
import shop from '../config/shop.json'
import { peso } from '../lib/money'
import { photoUrl, TRIANGLE } from './bits'

// The logo at full size, with a real toy inside each shape. Coordinates are the logo's own.
const shapes = [
  { id: 'food-cutting', kind: 'circle', color: '#ffbf05', photo: 'cut-fruits', box: [555, 275, 360, 240], tag: 'Food cutting set', at: { right: '1%', top: '-3%' } },
  { id: 'eight-in-one', kind: 'triangle', color: '#02a5a2', photo: 'eight-stacker', box: [330, 388, 450, 300], tag: '8-in-1 toy set', at: { left: '47%', top: '82%' } },
  { id: 'word-spelling', kind: 'square', color: '#fa4b4d', photo: 'spelling-open', box: [347, 285, 345, 230], tag: 'Word spelling game', at: { left: '-2%', top: '8%' } },
] as const

function Outline({ kind }: { kind: (typeof shapes)[number]['kind'] }) {
  if (kind === 'circle') return <circle cx="732" cy="399" r="105" />
  if (kind === 'triangle') return <path d={TRIANGLE} />
  return <rect x="443" y="293" width="208" height="212" rx="40" />
}

export function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>Little hands. Big&nbsp;ideas.</h1>
        <p>Learning toys, puzzles and pretend-play sets from {peso(lowestPrice)}. Pick up in {shop.city} or have it delivered.</p>
        <p className="hero-actions">
          <a className="button" href="#shop">Shop toys</a>
          <a className="link" href="#how-to-order">How to order</a>
        </p>
      </div>
      <div className="blocks">
        <svg viewBox="430 287 412 398" aria-hidden="true">
          <defs>
            {shapes.map((s) => <clipPath key={s.id} id={`clip-${s.kind}`}><Outline kind={s.kind} /></clipPath>)}
          </defs>
          {shapes.map((s) => {
            const [x, y, width, height] = s.box
            return (
              <a key={s.id} href={`#/toy/${s.id}`} tabIndex={-1} className={`block ${s.kind}`}>
                <g fill={s.color}><Outline kind={s.kind} /></g>
                <g clipPath={`url(#clip-${s.kind})`}>
                  <image href={photoUrl(s.photo, 'l')} x={x} y={y} width={width} height={height} preserveAspectRatio="xMidYMid slice" />
                </g>
              </a>
            )
          })}
        </svg>
        {shapes.map((s) => {
          const price = findProduct(s.id)?.price
          return (
            <a key={s.id} className={`tag ${s.kind}`} style={s.at} href={`#/toy/${s.id}`}>
              {s.tag} {price != null && <b>{peso(price)}</b>}
            </a>
          )
        })}
      </div>
    </section>
  )
}
