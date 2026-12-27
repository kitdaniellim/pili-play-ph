import type { Photo } from '../lib/types'

const file = (name: string, size: 's' | 'l') => `${import.meta.env.BASE_URL}photos/${name}-${size}.webp`

export function Pic({ photo, sizes, eager, className, ...rest }: { photo: Photo; sizes: string; eager?: boolean; className?: string } & Record<`data-${string}`, string | undefined>) {
  return (
    <img
      {...rest}
      className={className}
      src={file(photo.src, 's')}
      srcSet={`${file(photo.src, 's')} 560w, ${file(photo.src, 'l')} 1200w`}
      sizes={sizes}
      alt={photo.alt}
      width={1200}
      height={800}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}
export const photoUrl = file

/** The logo's three shapes, in its own geometry. */
export const TRIANGLE = 'M530.7 480 441 627.3A34 34 0 0 0 470 679H618A34 34 0 0 0 647 627.3L557.3 480Z'

export function Stepper({ qty, onChange, label }: { qty: number; onChange: (qty: number) => void; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" onClick={() => onChange(qty - 1)} aria-label={qty === 1 ? `Remove ${label}` : `One less ${label}`}>−</button>
      <output aria-live="polite">{qty}</output>
      <button type="button" onClick={() => onChange(qty + 1)} aria-label={`One more ${label}`}>+</button>
    </div>
  )
}
