/**
 * The woven basket, in the same flat wood as the xylophone. The logo's three shapes sit in it:
 * one for the first toy, two for the second, all three from then on.
 */
export function Basket({ blocks, className = '' }: { blocks: number; className?: string }) {
  return (
    <svg className={`basket ${className}`} viewBox="0 0 64 58" aria-hidden="true">
      <path className="basket-handle" d="M10 30C10 -5 54 -5 54 30" />
      <BasketBlocks count={blocks} />
      <BasketBody />
    </svg>
  )
}

export const BasketBlocks = ({ count }: { count: number }) => (
  <g className="basket-blocks">
    <path className={count > 2 ? 'in' : undefined} fill="var(--teal)" d="M46.5 12.5c1-1.7 3.3-1.7 4.2.1L57 27.5 38.5 30c-1 0-1.5-1-1-1.9Z" />
    <circle className={count > 1 ? 'in' : undefined} fill="var(--yellow)" cx="34.5" cy="20" r="9.5" />
    <rect className={count > 0 ? 'in' : undefined} fill="var(--red)" x="11" y="12.5" width="17.5" height="19" rx="3.5" transform="rotate(-7 20 22)" />
  </g>
)

export const BasketBody = () => (
  <g className="basket-body">
    <path className="basket-side" d="M5.5 29h53l-4.3 22.7A6 6 0 0 1 48.3 56.5H15.7a6 6 0 0 1-5.9-4.8Z" />
    <path className="basket-weave" d="M12 38.5h7M25 38.5h8M39 38.5h8M52.5 38.5h1M9.5 45h4M19 45h7M32 45h8M46 45h7M15 51.3h5M26 51.3h7M39 51.3h7" />
    <rect className="basket-rim" x="2.5" y="26" width="59" height="8" rx="4" />
  </g>
)

/** For Add buttons: the same basket in one colour, with a block that hops when the button is pointed at. */
export const AddIcon = () => (
  <svg className="basket" viewBox="0 0 64 58" aria-hidden="true">
    <path className="basket-handle" d="M10 28C10 -5 54 -5 54 28" />
    <rect className="hop" fill="var(--red)" x="21" y="11" width="22" height="22" rx="5" transform="rotate(-8 32 22)" />
    <g className="basket-body">
      <rect className="basket-rim" x="2" y="25" width="60" height="8.5" rx="4.2" />
      <path className="basket-side" d="M7 37h50l-3.2 15.5a5 5 0 0 1-4.9 4H15.1a5 5 0 0 1-4.9-4Z" />
      <path className="basket-weave" d="M17 43.5h7M31 43.5h8M46 43.5h4M15 50h4M25 50h8M40 50h7" />
    </g>
  </svg>
)
