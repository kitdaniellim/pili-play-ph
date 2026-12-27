export type CategoryId = 'learning' | 'puzzles' | 'pretend' | 'making'
export type Fulfilment = 'pickup' | 'delivery'
export type PaymentId = 'cash' | 'maribank' | 'bank'

export interface Photo { src: string; alt: string }
export interface Variant { id: string; name: string; detail?: string; photo: Photo }

export interface Product {
  id: string
  name: string
  /** Pesos. null means the shop has not posted a price yet. */
  price: number | null
  category: CategoryId
  blurb: string
  includes: string[]
  age?: string
  safety?: string
  photos: Photo[]
  /** What the variants are called, e.g. "Design" or "Set". */
  variantLabel?: string
  variants?: Variant[]
}

export interface BasketLine { productId: string; variantId?: string; qty: number }

/** What the customer types into the order form. */
export interface OrderDraft {
  name: string
  phone: string
  fulfilment: Fulfilment
  /** YYYY-MM-DD in the shop's time zone, or '' while nothing is chosen. */
  day: string
  address: string
  payment: PaymentId | ''
  note: string
}

export interface OrderLine { productId: string; variantId?: string; name: string; variant?: string; qty: number; price: number }

export interface Order extends Omit<OrderDraft, 'payment'> {
  id: string
  createdAt: string
  payment: PaymentId
  lines: OrderLine[]
  subtotal: number
}
