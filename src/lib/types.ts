export type CategoryId = 'learning' | 'puzzles' | 'pretend' | 'making'
export type Fulfilment = 'pickup' | 'delivery'
export type PaymentId = 'cash' | 'gcash' | 'maribank' | 'bank'

export interface Photo { src: string; alt: string }

/** A cut-out toy from public/toys, placed inside a coloured tile with plain CSS values. */
export interface Cut { src: string; at: Partial<Record<'left' | 'right' | 'top' | 'bottom' | 'width' | 'height', string>>; turn?: number; clip?: string }
/** Either cut-out toys on a colour, or one photo that fills the tile. */
export interface TileArt { bg: 'red' | 'yellow' | 'teal' | 'navy'; cuts: Cut[]; photo?: string; alt: string }

export interface Variant {
  id: string
  name: string
  detail?: string
  /** Only when it differs from the toy's own price. */
  price?: number
  tile: TileArt
  /** Small picture for choosing between them, from public/photos. */
  pick: string
}

export interface Product {
  id: string
  name: string
  /** Pesos. null means the shop has not posted a price yet. */
  price: number | null
  category: CategoryId
  blurb: string
  includes: string[]
  /** What a gift buyer checks first after the age, shown on the card. */
  facts?: string
  age?: string
  safety?: string
  tile: TileArt
  /** One card in the grid is a circle, like the logo's. */
  round?: boolean
  /** Art for the double-width tile, if this toy gets one. */
  wide?: TileArt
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
  /** The order this one takes the place of, when the customer went back to change it. */
  replaces?: string
}
