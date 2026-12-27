import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { findProduct, priceOf } from '../config/products'
import type { BasketLine, OrderLine, TileArt } from './types'

const KEY = 'pili.basket'
/** Most of one toy in one order. */
export const MAX = 20

export interface FullLine extends OrderLine { key: string; tile: TileArt }

interface Basket {
  lines: FullLine[]
  count: number
  total: number
  qtyOf: (productId: string, variantId?: string) => number
  setQty: (productId: string, variantId: string | undefined, qty: number) => void
  replace: (lines: BasketLine[]) => void
}

const Ctx = createContext<Basket | null>(null)
const same = (l: BasketLine, p: string, v?: string) => l.productId === p && l.variantId === v

function resolve(l: BasketLine): FullLine | null {
  const p = findProduct(l.productId)
  const price = p && priceOf(p, l.variantId)
  if (!p || price === null || price === undefined) return null
  const v = p.variants?.find((x) => x.id === l.variantId)
  if (p.variants && !v) return null
  if (!Number.isInteger(l.qty) || l.qty < 1) return null
  return { key: `${p.id}/${v?.id ?? ''}`, productId: p.id, variantId: v?.id, name: p.name, variant: v?.name, qty: Math.min(l.qty, MAX), price, tile: v?.tile ?? p.tile }
}

function load(): BasketLine[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(raw) ? raw.filter((l) => l && typeof l === 'object' && resolve(l)) : []
  } catch {
    return []
  }
}

export const savedCount = () => load().length

export function BasketProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState(load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(raw)) } catch { /* private mode: the basket lasts for this visit */ }
  }, [raw])

  const value = useMemo<Basket>(() => {
    const lines = raw.flatMap((l) => resolve(l) ?? [])
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.qty * l.price, 0),
      qtyOf: (p, v) => raw.find((l) => same(l, p, v))?.qty ?? 0,
      setQty: (p, v, qty) =>
        setRaw((ls) => {
          const q = Math.min(MAX, qty)
          if (q < 1) return ls.filter((l) => !same(l, p, v))
          return ls.some((l) => same(l, p, v)) ? ls.map((l) => (same(l, p, v) ? { ...l, qty: q } : l)) : [...ls, { productId: p, variantId: v, qty: q }]
        }),
      replace: setRaw,
    }
  }, [raw])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useBasket = () => {
  const b = useContext(Ctx)
  if (!b) throw new Error('useBasket needs BasketProvider')
  return b
}
