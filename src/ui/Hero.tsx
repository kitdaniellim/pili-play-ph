import { findProduct, lowestPrice } from '../config/products'
import shop from '../config/shop.json'
import { Price, toyUrl } from './bits'

// The logo's three shapes, spaced out a little, each with a real toy in it. Toys may climb out of the top and nowhere else.
const blocks = [
  {
    id: 'eight-in-one', kind: 'triangle', toy: 'stacker', box: [62, 278, 89, 216], spin: '107px 500px',
    shape: <path d="M107 332 29 470H185Z" strokeWidth="60" strokeLinejoin="round" />,
    clip: 'M-10 260H230V510H-10Z', at: [232, 492],
  },
  {
    id: 'word-spelling', kind: 'circle', toy: 'cubes2', box: [204, 27, 266, 221], spin: '337px 137px',
    shape: <circle cx="337" cy="137" r="107" />,
    clip: 'M230 137A107 107 0 0 1 444 137A107 107 0 0 1 230 137Z', at: [246, 268],
  },
  {
    id: 'salad', kind: 'square', toy: 'salad', box: [-4, 5, 330, 252.7], spin: '107px 244px',
    shape: <rect x="0" y="30" width="214" height="214" rx="42" />,
    // The square, plus the outline of the one fork that reaches past it
    clip: 'M42 30H157L181 2 203 6 203 20 191 31A42 42 0 0 1 214 72V202A42 42 0 0 1 172 244H42A42 42 0 0 1 0 202V72A42 42 0 0 1 42 30Z', at: [8, 268],
  },
] as const

export function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>Pili na!</h1>
        <p className="sells">Wooden toys, puzzles and art supplies from <Price of={lowestPrice} /></p>
        <p>Pick up in {shop.city}, or we’ll send them to you.</p>
        <p className="go"><a className="button" href="#shop">Shop toys</a> <a className="link" href="#how-to-order">How to order</a></p>
      </div>
      <svg className="blocks" viewBox="-6 0 460 504">
        <defs>{blocks.map((b) => <clipPath key={b.id} id={`in-${b.kind}`}><path d={b.clip} /></clipPath>)}</defs>
        {blocks.map((b) => {
          const [x, y, width, height] = b.box
          const toy = findProduct(b.id)
          return (
            <a key={b.id} href={`#/toy/${b.id}`} className={`block ${b.kind}`} style={{ transformOrigin: b.spin }}>
              {b.shape}
              <g clipPath={`url(#in-${b.kind})`}>
                <image href={toyUrl(b.toy, 'h')} x={x} y={y} width={width} height={height} style={{ transformOrigin: b.spin }} />
              </g>
              <text x={b.at[0]} y={b.at[1]}>{toy?.name.replace('Wooden ', '')} {toy?.price != null && <tspan className="cost">₱{toy.price}</tspan>}</text>
            </a>
          )
        })}
      </svg>
    </section>
  )
}
