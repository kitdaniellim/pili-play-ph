import { useEffect, useState } from 'react'
import { findProduct, lowestPrice } from '../config/products'
import shop from '../config/shop.json'
import { Price, toyUrl } from './bits'

// The logo's three shapes, spaced out a little, each with a real toy in it. Toys may climb out of the top and nowhere else.
// `dot` sits on the toy, `lead` runs from it to the name at `at`. All three names fit in the empty corner together.
const blocks = [
  {
    id: 'eight-in-one', kind: 'triangle', toy: 'stacker', box: [62, 254, 89, 216], spin: '107px 476px',
    shape: <path d="M107 308 29 446H185Z" strokeWidth="60" strokeLinejoin="round" />,
    clip: 'M-10 236H230V486H-10Z', dot: [124, 408], lead: 'M124 408H244', at: [254, 404],
  },
  {
    id: 'word-spelling', kind: 'circle', toy: 'cubes2', box: [204, 27, 266, 221], spin: '337px 137px',
    shape: <circle cx="337" cy="137" r="107" />,
    clip: 'M230 137A107 107 0 0 1 444 137A107 107 0 0 1 230 137Z', dot: [394, 196], lead: 'M394 196V262', at: [444, 280], end: true,
  },
  {
    id: 'salad', kind: 'square', toy: 'salad', box: [-4, 5, 330, 252.7], spin: '107px 244px',
    shape: <rect x="0" y="30" width="214" height="214" rx="42" />,
    // The square, plus the outline of the one fork that reaches past it
    clip: 'M42 30H157L181 2 203 6 203 20 191 31A42 42 0 0 1 214 72V202A42 42 0 0 1 172 244H42A42 42 0 0 1 0 202V72A42 42 0 0 1 42 30Z', dot: [166, 206], lead: 'M166 206 222 338H244', at: [254, 334],
  },
] as const

export function Hero() {
  // Once the shapes have landed, one name shows itself, so people know the toys answer to the mouse.
  const [shown, setShown] = useState<string | null>(null)
  useEffect(() => {
    if (scrollY > 200 || !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches || document.documentElement.classList.contains('calm')) return
    const on = setTimeout(() => setShown('word-spelling'), 1500)
    const off = setTimeout(() => setShown(null), 4200)
    return () => { clearTimeout(on); clearTimeout(off) }
  }, [])

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>Pili na!</h1>
        <p className="sells">Wooden toys, puzzles and art supplies from <Price of={lowestPrice} /></p>
        <p>Pick up in {shop.city}, or we’ll send them to you.</p>
        <p className="go"><a className="button" href="#shop">Shop toys</a> <a className="link" href="#how-to-order">How to order</a></p>
      </div>
      <svg className="blocks" viewBox="-6 0 460 480">
        <defs>{blocks.map((b) => <clipPath key={b.id} id={`in-${b.kind}`}><path d={b.clip} /></clipPath>)}</defs>
        {blocks.map((b) => {
          const [x, y, width, height] = b.box
          const toy = findProduct(b.id)
          const anchor = 'end' in b ? 'end' : 'start'
          return (
            <a key={b.id} href={`#/toy/${b.id}`} className={`block ${b.kind}${shown === b.id ? ' shown' : ''}`} style={{ transformOrigin: b.spin }} onPointerEnter={() => setShown(null)}>
              {b.shape}
              <g clipPath={`url(#in-${b.kind})`}>
                <image href={toyUrl(b.toy, 'h')} x={x} y={y} width={width} height={height} style={{ transformOrigin: b.spin }} />
              </g>
              <g className="callout">
                <path className="lead under" d={b.lead} pathLength="1" />
                <path className="lead" d={b.lead} pathLength="1" />
                <circle className="dot" cx={b.dot[0]} cy={b.dot[1]} r="6" />
                <g className="tag">
                  <text x={b.at[0]} y={b.at[1]} textAnchor={anchor}>{toy?.name.replace('Wooden ', '')}</text>
                  {toy?.price != null && <text className="cost" x={b.at[0]} y={b.at[1] + 25} textAnchor={anchor}><tspan className="peso">₱</tspan>{toy.price}</text>}
                </g>
              </g>
            </a>
          )
        })}
      </svg>
    </section>
  )
}
